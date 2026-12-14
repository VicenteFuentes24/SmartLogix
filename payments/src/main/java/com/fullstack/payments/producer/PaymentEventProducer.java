package com.fullstack.payments.producer;

import com.fullstack.payments.model.Payment;
import com.fullstack.payments.model.PaymentStatus;
import org.springframework.amqp.AmqpException;
import org.springframework.amqp.core.MessageDeliveryMode;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

@Component
public class PaymentEventProducer {

    private final RabbitTemplate rabbitTemplate;

    @Value("${smartlogix.rabbitmq.exchange}")
    private String exchangeName;

    @Value("${smartlogix.rabbitmq.payment-approved.routing-key}")
    private String paymentApprovedRoutingKey;

    @Value("${smartlogix.rabbitmq.payment-rejected.routing-key}")
    private String paymentRejectedRoutingKey;

    @Value("${smartlogix.rabbitmq.payment-refund-pending.routing-key}")
    private String paymentRefundPendingRoutingKey;

    public PaymentEventProducer(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void publishPaymentProcessed(Payment payment) {
        if (payment.getStatus() == PaymentStatus.APPROVED) {
            publish(paymentApprovedRoutingKey, buildPayload(
                    "payment.approved",
                    "Pago aprobado",
                    "Tu pago del pedido " + payment.getOrderId() + " fue aprobado.",
                    payment,
                    null
            ));
            return;
        }

        if (payment.getStatus() == PaymentStatus.REJECTED) {
            publish(paymentRejectedRoutingKey, buildPayload(
                    "payment.rejected",
                    "Pago rechazado",
                    "Tu pago del pedido " + payment.getOrderId() + " fue rechazado.",
                    payment,
                    null
            ));
        }
    }

    public void publishRefundPending(Payment payment) {
        publish(paymentRefundPendingRoutingKey, buildPayload(
                "payment.refund.pending",
                "Reembolso pendiente",
                "El pedido " + payment.getOrderId() + " tiene un reembolso pendiente de revision.",
                payment,
                "ADMIN"
        ));
    }

    private Map<String, Object> buildPayload(String eventType, String title, String message, Payment payment, String targetRole) {
        Map<String, String> metadata = new LinkedHashMap<>();
        metadata.put("paymentId", payment.getId() == null ? "" : payment.getId().toString());
        metadata.put("orderId", payment.getOrderId().toString());
        metadata.put("status", String.valueOf(payment.getStatus()));
        metadata.put("total", String.valueOf(payment.getTotal()));

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("eventType", eventType);
        payload.put("sourceService", "Payments");
        payload.put("targetUserId", payment.getUserId() == null ? null : payment.getUserId().toString());
        payload.put("targetRole", targetRole);
        payload.put("title", title);
        payload.put("message", message);
        payload.put("entityId", payment.getId() == null ? payment.getOrderId().toString() : payment.getId().toString());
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
            System.out.println("PAYMENTS RABBITMQ: No se pudo publicar evento de pago: " + exception.getMessage());
        }
    }
}
