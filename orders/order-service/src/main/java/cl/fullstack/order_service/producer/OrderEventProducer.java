package cl.fullstack.order_service.producer;

import cl.fullstack.order_service.model.Order;
import org.springframework.amqp.AmqpException;
import org.springframework.amqp.core.MessageDeliveryMode;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

@Component
public class OrderEventProducer {

    private final RabbitTemplate rabbitTemplate;

    @Value("${smartlogix.rabbitmq.exchange}")
    private String exchangeName;

    @Value("${smartlogix.rabbitmq.order-created.routing-key}")
    private String orderCreatedRoutingKey;

    @Value("${smartlogix.rabbitmq.order-status-changed.routing-key}")
    private String orderStatusChangedRoutingKey;

    public OrderEventProducer(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void publishOrderCreated(Order order) {
        publish(orderCreatedRoutingKey, buildPayload(
                "order.created",
                "Pedido creado correctamente",
                "Tu pedido " + order.getId() + " fue creado correctamente.",
                order
        ));
    }

    public void publishOrderStatusChanged(Order order) {
        publish(orderStatusChangedRoutingKey, buildPayload(
                "order.status.changed",
                "Estado del pedido actualizado",
                "Tu pedido " + order.getId() + " ahora esta en estado " + order.getStatus() + ".",
                order
        ));
    }

    private Map<String, Object> buildPayload(String eventType, String title, String message, Order order) {
        Map<String, String> metadata = new LinkedHashMap<>();
        metadata.put("orderId", order.getId().toString());
        metadata.put("status", String.valueOf(order.getStatus()));
        metadata.put("total", String.valueOf(order.getTotal()));

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("eventType", eventType);
        payload.put("sourceService", "Orders");
        payload.put("targetUserId", order.getUserId().toString());
        payload.put("title", title);
        payload.put("message", message);
        payload.put("entityId", order.getId().toString());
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
            System.out.println("ORDERS RABBITMQ: No se pudo publicar evento de pedido: " + exception.getMessage());
        }
    }
}
