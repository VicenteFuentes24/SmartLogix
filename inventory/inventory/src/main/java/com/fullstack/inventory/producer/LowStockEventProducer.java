package com.fullstack.inventory.producer;

import com.fullstack.inventory.event.LowStockEvent;
import org.springframework.amqp.AmqpException;
import org.springframework.amqp.core.MessageDeliveryMode;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

@Component
public class LowStockEventProducer {

    private final RabbitTemplate rabbitTemplate;

    @Value("${smartlogix.rabbitmq.exchange}")
    private String exchangeName;

    @Value("${smartlogix.rabbitmq.low-stock.routing-key}")
    private String lowStockRoutingKey;

    public LowStockEventProducer(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void publish(LowStockEvent event) {
        try {
            Map<String, String> metadata = new LinkedHashMap<>();
            metadata.put("productId", event.getProductId().toString());
            metadata.put("productName", event.getProductName());
            metadata.put("sku", event.getSku());
            metadata.put("currentStock", String.valueOf(event.getCurrentStock()));
            metadata.put("minimumStock", String.valueOf(event.getMinimumStock()));

            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("eventType", "low.stock.detected");
            payload.put("sourceService", "Inventory");
            payload.put("targetRole", "ADMIN");
            payload.put("title", "Stock bajo detectado");
            payload.put("message", "Producto " + event.getProductName()
                    + " (SKU " + event.getSku() + ") tiene stock "
                    + event.getCurrentStock() + " y minimo " + event.getMinimumStock());
            payload.put("entityId", event.getProductId().toString());
            payload.put("productId", event.getProductId().toString());
            payload.put("productName", event.getProductName());
            payload.put("sku", event.getSku());
            payload.put("currentStock", event.getCurrentStock());
            payload.put("minimumStock", event.getMinimumStock());
            payload.put("metadata", metadata);
            payload.put("occurredAt", LocalDateTime.now().toString());

            rabbitTemplate.convertAndSend(exchangeName, lowStockRoutingKey, payload, message -> {
                message.getMessageProperties().setDeliveryMode(MessageDeliveryMode.PERSISTENT);
                return message;
            });
        } catch (AmqpException exception) {
            System.out.println("INVENTORY RABBITMQ: No se pudo publicar stock bajo: " + exception.getMessage());
        }
    }
}
