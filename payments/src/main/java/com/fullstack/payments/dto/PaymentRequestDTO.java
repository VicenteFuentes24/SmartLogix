package com.fullstack.payments.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.UUID;

@Getter
@Setter
@Schema(description = "Request para procesar un pago de una orden")
public class PaymentRequestDTO {

    @Schema(description = "ID de orden", example = "6be24555-59a4-4681-a423-2e7120ed5eff")
    @NotNull(message = "El ID del pedido es obligatorio")
    private UUID orderId;

    @Schema(description = "ID de usuario comprador", example = "60246ea1-1104-4e89-a224-a46c93cc7f25")
    @NotNull(message = "El ID del usuario es obligatorio")
    private UUID userId;

    @Schema(description = "ID del producto principal", example = "3bc3098b-c839-4f19-b4f0-93991f9c1c24")
    @NotNull(message = "El ID del producto es obligatorio")
    private UUID productId;

    @Schema(description = "Cantidad total", example = "2")
    @NotNull(message = "La cantidad es obligatoria")
    @Positive(message = "La cantidad debe ser mayor a 0")
    private Integer quantity;

    @Schema(description = "Total a pagar", example = "25980")
    @NotNull(message = "El total es obligatorio")
    @Positive(message = "El total debe ser mayor a 0")
    private BigDecimal total;

    /*
     * Para simular pago:
     * true  -> APPROVED
     * false -> REJECTED
     *
     * En una integración real, esto vendría desde Webpay, MercadoPago, etc.
     */
    @Schema(description = "Simulacion de pago aprobado/rechazado", example = "true")
    private boolean approved = true;
}
