package com.fullstack.inventory.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "Request para registrar un movimiento manual de stock")
public class StockMovementRequestDTO {

    @Schema(description = "Cantidad del movimiento", example = "5")
    @NotNull(message = "La cantidad es obligatoria")
    @Positive(message = "La cantidad debe ser mayor a 0")
    private Integer quantity;

    @Schema(description = "Motivo o descripcion del movimiento", example = "Reposicion de bodega")
    private String description;
}
