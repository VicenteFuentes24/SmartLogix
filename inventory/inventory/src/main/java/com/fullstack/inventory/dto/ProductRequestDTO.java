package com.fullstack.inventory.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.UUID;

@Getter
@Setter
@Schema(description = "Datos para crear o actualizar un producto del catalogo")
public class ProductRequestDTO {

    @Schema(description = "Nombre visible del producto", example = "Notebook Lenovo ThinkPad")
    @NotBlank(message = "El nombre del producto es obligatorio")
    @Size(max = 120, message = "El nombre del producto no puede superar 120 caracteres")
    private String name;

    @Schema(description = "SKU unico del producto", example = "NB-LEN-001")
    @NotBlank(message = "El SKU es obligatorio")
    @Size(max = 60, message = "El SKU no puede superar 60 caracteres")
    private String sku;

    @Schema(description = "Stock disponible", example = "25")
    @NotNull(message = "El stock es obligatorio")
    @PositiveOrZero(message = "El stock no puede ser negativo")
    @Max(value = 999999, message = "El stock no puede superar 999999 unidades")
    private Integer stock;

    @Schema(description = "Umbral para alerta de stock bajo", example = "5")
    @NotNull(message = "El stock minimo es obligatorio")
    @PositiveOrZero(message = "El stock minimo no puede ser negativo")
    @Max(value = 999999, message = "El stock minimo no puede superar 999999 unidades")
    private Integer minimumStock;

    @Schema(description = "Precio unitario", example = "499990")
    @NotNull(message = "El precio es obligatorio")
    @Positive(message = "El precio debe ser mayor a 0")
    private BigDecimal price;

    @Schema(description = "URL publica de imagen del producto", example = "https://smartlogix.cl/img/notebook.png")
    @Size(max = 1000, message = "La URL de imagen no puede superar 1000 caracteres")
    private String imageUrl;

    @Schema(description = "ID de la categoria asignada al producto", example = "3bc3098b-c839-4f19-b4f0-93991f9c1c24")
    private UUID categoryId;
}
