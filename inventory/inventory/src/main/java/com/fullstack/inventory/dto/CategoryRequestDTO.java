package com.fullstack.inventory.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "Datos para crear o actualizar una categoria de productos")
public class CategoryRequestDTO {

    @Schema(description = "Nombre visible de la categoria", example = "Tecnologia")
    @NotBlank(message = "El nombre de la categoria es obligatorio")
    @Size(max = 80, message = "El nombre de la categoria no puede superar 80 caracteres")
    private String name;

    @Schema(description = "URL publica de imagen de la categoria", example = "https://smartlogix.cl/img/tecnologia.png")
    @Size(max = 1000, message = "La URL de imagen no puede superar 1000 caracteres")
    private String imageUrl;

    @Schema(description = "Indica si la categoria esta activa", example = "true")
    private Boolean active;
}