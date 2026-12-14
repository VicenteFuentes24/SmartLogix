package com.fullstack.notifications.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@Schema(description = "Request para crear notificacion de stock bajo")
public class LowStockNotificationRequest {

    @Schema(description = "ID del producto con stock bajo", example = "3bc3098b-c839-4f19-b4f0-93991f9c1c24")
    @NotNull(message = "El ID del producto es obligatorio")
    private UUID productId;

    @Schema(description = "Nombre del producto", example = "Notebook Lenovo")
    @NotBlank(message = "El nombre del producto es obligatorio")
    private String productName;

    @Schema(description = "SKU del producto", example = "NB-LEN-001")
    @NotBlank(message = "El SKU es obligatorio")
    private String sku;

    @Schema(description = "Stock actual", example = "3")
    @NotNull(message = "El stock actual es obligatorio")
    private Integer currentStock;

    @Schema(description = "Stock minimo configurado", example = "5")
    @NotNull(message = "El stock minimo es obligatorio")
    private Integer minimumStock;
}
