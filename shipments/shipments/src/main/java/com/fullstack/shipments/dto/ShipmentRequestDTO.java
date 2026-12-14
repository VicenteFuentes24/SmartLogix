package com.fullstack.shipments.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@Schema(description = "Request para crear un envio desde una orden")
public class ShipmentRequestDTO {

    @Schema(description = "ID de orden", example = "6be24555-59a4-4681-a423-2e7120ed5eff")
    @NotNull(message = "El ID del pedido es obligatorio")
    private UUID orderId;

    @Schema(description = "ID de usuario comprador", example = "60246ea1-1104-4e89-a224-a46c93cc7f25")
    @NotNull(message = "El ID del usuario es obligatorio")
    private UUID userId;

    @Schema(description = "Region de despacho", example = "Metropolitana de Santiago")
    private String addressRegion;
    @Schema(description = "Comuna de despacho", example = "Providencia")
    private String addressComuna;
    @Schema(description = "Calle de despacho", example = "Los Leones")
    private String addressCalle;
    @Schema(description = "Numero de despacho", example = "123")
    private String addressNumero;
    @Schema(description = "Detalle adicional", example = "Depto 404")
    private String addressDetalle;
}
