package com.fullstack.notifications.consumer;

import com.fullstack.notifications.dto.NotificationEventDTO;
import com.fullstack.notifications.service.NotificationService;
import com.rabbitmq.client.Channel;
import org.springframework.amqp.core.Message;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

@Component
public class LowStockNotificationConsumer {

    private final NotificationService notificationService;

    public LowStockNotificationConsumer(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @RabbitListener(queues = "${smartlogix.rabbitmq.notifications.queue}")
    public void consume(Map<String, Object> payload, Message message, Channel channel) throws IOException {
        long deliveryTag = message.getMessageProperties().getDeliveryTag();

        try {
            String routingKey = message.getMessageProperties().getReceivedRoutingKey();
            NotificationEventDTO event = toEvent(payload, routingKey);
            notificationService.createFromEvent(event);
            channel.basicAck(deliveryTag, false);
            System.out.println("NOTIFICATIONS RABBITMQ: Notificacion creada desde evento " + event.getEventType());
        } catch (Exception exception) {
            System.out.println("NOTIFICATIONS RABBITMQ: Error al consumir evento, se reencola: " + exception.getMessage());
            channel.basicNack(deliveryTag, false, true);
        }
    }

    private NotificationEventDTO toEvent(Map<String, Object> payload, String routingKey) {
        String eventType = firstString(payload, "eventType", "type");
        if (isBlank(eventType)) {
            eventType = routingKey;
        }

        if (isLowStockEvent(eventType, payload)) {
            return lowStockEvent(payload, eventType);
        }

        return NotificationEventDTO.builder()
                .eventType(eventType)
                .sourceService(firstString(payload, "sourceService", "source"))
                .targetUserId(firstString(payload, "targetUserId", "userId"))
                .targetRole(resolveTargetRole(eventType, firstString(payload, "targetRole", "role")))
                .title(cleanOrDefault(firstString(payload, "title"), defaultTitle(eventType)))
                .message(cleanOrDefault(firstString(payload, "message"), defaultMessage(eventType)))
                .entityId(firstString(payload, "entityId", "orderId", "paymentId", "shipmentId", "productId"))
                .metadata(toMetadata(payload))
                .occurredAt(toLocalDateTime(payload.get("occurredAt")))
                .build();
    }

    private NotificationEventDTO lowStockEvent(Map<String, Object> payload, String eventType) {
        Map<String, String> metadata = toMetadata(payload);
        String productName = cleanOrDefault(metadata.get("productName"), "producto sin nombre");
        String sku = cleanOrDefault(metadata.get("sku"), "sin SKU");
        String currentStock = cleanOrDefault(metadata.get("currentStock"), "0");
        String minimumStock = cleanOrDefault(metadata.get("minimumStock"), "0");

        return NotificationEventDTO.builder()
                .eventType(cleanOrDefault(eventType, "low.stock.detected"))
                .sourceService(cleanOrDefault(firstString(payload, "sourceService", "source"), "Inventory"))
                .targetRole("ADMIN")
                .title(cleanOrDefault(firstString(payload, "title"), "Stock bajo detectado"))
                .message(cleanOrDefault(
                        firstString(payload, "message"),
                        "Producto " + productName + " (SKU " + sku + ") tiene stock " + currentStock + " y minimo " + minimumStock
                ))
                .entityId(firstString(payload, "entityId", "productId"))
                .metadata(metadata)
                .occurredAt(toLocalDateTime(payload.get("occurredAt")))
                .build();
    }

    private boolean isLowStockEvent(String eventType, Map<String, Object> payload) {
        return "low.stock.detected".equalsIgnoreCase(cleanOrDefault(eventType, ""))
                || payload.containsKey("currentStock")
                || payload.containsKey("minimumStock");
    }

    private String resolveTargetRole(String eventType, String targetRole) {
        if (!isBlank(targetRole)) {
            return targetRole;
        }

        if ("payment.refund.pending".equalsIgnoreCase(eventType)) {
            return "ADMIN";
        }

        return null;
    }

    private Map<String, String> toMetadata(Map<String, Object> payload) {
        Map<String, String> metadata = new LinkedHashMap<>();
        Object rawMetadata = payload.get("metadata");

        if (rawMetadata instanceof Map<?, ?> map) {
            map.forEach((key, value) -> {
                if (key != null && value != null) {
                    metadata.put(String.valueOf(key), String.valueOf(value));
                }
            });
        }

        payload.forEach((key, value) -> {
            if (value != null && !(value instanceof Map<?, ?>) && !"metadata".equals(key)) {
                metadata.putIfAbsent(key, String.valueOf(value));
            }
        });

        return metadata;
    }

    private LocalDateTime toLocalDateTime(Object value) {
        if (value instanceof LocalDateTime localDateTime) {
            return localDateTime;
        }

        if (value != null) {
            try {
                return LocalDateTime.parse(String.valueOf(value));
            } catch (Exception ignored) {
                return null;
            }
        }

        return null;
    }

    private String firstString(Map<String, Object> payload, String... keys) {
        for (String key : keys) {
            Object value = payload.get(key);
            if (value != null && !String.valueOf(value).isBlank()) {
                return String.valueOf(value).trim();
            }
        }
        return null;
    }

    private String defaultTitle(String eventType) {
        if ("order.created".equalsIgnoreCase(eventType)) return "Pedido creado correctamente";
        if ("order.status.changed".equalsIgnoreCase(eventType)) return "Estado del pedido actualizado";
        if ("payment.approved".equalsIgnoreCase(eventType)) return "Pago aprobado";
        if ("payment.rejected".equalsIgnoreCase(eventType)) return "Pago rechazado";
        if ("payment.refund.pending".equalsIgnoreCase(eventType)) return "Reembolso pendiente";
        if ("shipment.created".equalsIgnoreCase(eventType)) return "Envio creado";
        if ("shipment.delivered".equalsIgnoreCase(eventType)) return "Pedido entregado";
        return "Evento SmartLogix";
    }

    private String defaultMessage(String eventType) {
        if ("order.created".equalsIgnoreCase(eventType)) return "Tu pedido fue creado correctamente.";
        if ("order.status.changed".equalsIgnoreCase(eventType)) return "El estado de tu pedido fue actualizado.";
        if ("payment.approved".equalsIgnoreCase(eventType)) return "Tu pago fue aprobado correctamente.";
        if ("payment.rejected".equalsIgnoreCase(eventType)) return "Tu pago fue rechazado.";
        if ("payment.refund.pending".equalsIgnoreCase(eventType)) return "Existe un reembolso pendiente de revision.";
        if ("shipment.created".equalsIgnoreCase(eventType)) return "Se creo el envio de tu pedido.";
        if ("shipment.delivered".equalsIgnoreCase(eventType)) return "Tu pedido fue entregado.";
        return "Evento " + eventType + " recibido correctamente.";
    }

    private String cleanOrDefault(String value, String fallback) {
        return isBlank(value) ? fallback : value.trim();
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }
}
