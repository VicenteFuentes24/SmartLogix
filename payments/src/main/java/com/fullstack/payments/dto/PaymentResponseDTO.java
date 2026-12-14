package com.fullstack.payments.dto;

import com.fullstack.payments.model.Payment;
import com.fullstack.payments.model.PaymentStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Builder
@Schema(description = "Pago retornado por Payments sin exponer entidad JPA")
public class PaymentResponseDTO {

    @Schema(description = "ID de pago", example = "56a9c2d1-33ef-4fd9-95c2-908c0ed87350")
    private UUID paymentId;
    @Schema(description = "ID de orden asociada", example = "6be24555-59a4-4681-a423-2e7120ed5eff")
    private UUID orderId;
    @Schema(description = "ID de usuario", example = "60246ea1-1104-4e89-a224-a46c93cc7f25")
    private UUID userId;
    @Schema(description = "ID del producto principal", example = "3bc3098b-c839-4f19-b4f0-93991f9c1c24")
    private UUID productId;
    @Schema(description = "Cantidad total pagada", example = "2")
    private Integer quantity;
    @Schema(description = "Monto total", example = "25980")
    private BigDecimal total;
    @Schema(description = "Estado del pago", example = "APPROVED")
    private PaymentStatus status;
    @Schema(description = "Indica si el pago fue aprobado", example = "true")
    private boolean approved;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static PaymentResponseDTO fromEntity(Payment payment) {
        boolean approved = payment.getStatus() == PaymentStatus.APPROVED;

        return PaymentResponseDTO.builder()
                .paymentId(payment.getId())
                .orderId(payment.getOrderId())
                .userId(payment.getUserId())
                .productId(payment.getProductId())
                .quantity(payment.getQuantity())
                .total(payment.getTotal())
                .status(payment.getStatus())
                .approved(approved)
                .createdAt(payment.getCreatedAt())
                .updatedAt(payment.getUpdatedAt())
                .build();
    }
}
