package com.fullstack.inventory.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Schema(description = "Resultado de disponibilidad de stock para un producto")
public class StockCheckResponseDTO {

    @Schema(description = "Disponibilidad para la cantidad solicitada", example = "true")
    private boolean available;
    @Schema(description = "Stock actual", example = "10")
    private Integer currentStock;
    @Schema(description = "Cantidad solicitada", example = "2")
    private Integer requestedQuantity;
}
