package com.fullstack.shipments.producer;

import com.fullstack.shipments.model.Shipment;
import org.springframework.amqp.AmqpException;
import org.springframework.amqp.core.MessageDeliveryMode;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

@Component
public class ShipmentDeliveredEventProducer {

    private final RabbitTemplate rabbitTemplate;

    @Value("${smartlogix.rabbitmq.exchange}")
    private String exchangeName;

    @Value("${smartlogix.rabbitmq.shipment-created.routing-key}")
    private String shipmentCreatedRoutingKey;

    @Value("${smartlogix.rabbitmq.shipment-delivered.routing-key}")
    private String shipmentDeliveredRoutingKey;

    public ShipmentDeliveredEventProducer(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void publishCreated(Shipment shipment) {
        publish(shipmentCreatedRoutingKey, buildPayload(
                "shipment.created",
                "Envio creado",
                "Se creo el envio para tu pedido " + shipment.getOrderId() + ".",
                shipment
        ));
    }

    public void publishDelivered(Shipment shipment) {
        publish(shipmentDeliveredRoutingKey, buildPayload(
                "shipment.delivered",
                "Pedido entregado",
                "Tu pedido " + shipment.getOrderId() + " fue entregado.",
                shipment
        ));
    }

    public void publish(UUID orderId, UUID shipmentId) {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("eventType", "shipment.delivered");
        payload.put("sourceService", "Shipments");
        payload.put("orderId", orderId.toString());
        payload.put("shipmentId", shipmentId.toString());
        payload.put("status", "DELIVERED");
        payload.put("entityId", shipmentId.toString());
        payload.put("occurredAt", LocalDateTime.now().toString());
        publish(shipmentDeliveredRoutingKey, payload);
    }

    private Map<String, Object> buildPayload(String eventType, String title, String message, Shipment shipment) {
        Map<String, String> metadata = new LinkedHashMap<>();
        metadata.put("orderId", shipment.getOrderId().toString());
        metadata.put("shipmentId", shipment.getId().toString());
        metadata.put("status", String.valueOf(shipment.getStatus()));

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("eventType", eventType);
        payload.put("sourceService", "Shipments");
        payload.put("targetUserId", shipment.getUserId() == null ? null : shipment.getUserId().toString());
        payload.put("title", title);
        payload.put("message", message);
        payload.put("entityId", shipment.getId().toString());
        payload.put("orderId", shipment.getOrderId().toString());
        payload.put("shipmentId", shipment.getId().toString());
        payload.put("metadata", metadata);
        payload.put("occurredAt", LocalDateTime.now().toString());
        return payload;
    }

    private void publish(String routingKey, Map<String, Object> payload) {
        try {
            rabbitTemplate.convertAndSend(exchangeName, routingKey, payload, message -> {
                message.getMessageProperties().setDeliveryMode(MessageDeliveryMode.PERSISTENT);
                return message;
            });
        } catch (AmqpException exception) {
            System.out.println("SHIPMENTS RABBITMQ: No se pudo publicar evento de envio: " + exception.getMessage());
        }
    }
}
