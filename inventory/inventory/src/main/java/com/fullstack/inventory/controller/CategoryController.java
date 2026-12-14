package com.fullstack.inventory.controller;

import com.fullstack.inventory.dto.CategoryRequestDTO;
import com.fullstack.inventory.dto.CategoryResponseDTO;
import com.fullstack.inventory.model.Category;
import com.fullstack.inventory.service.InventoryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/inventory/categories")
@RequiredArgsConstructor
@Tag(name = "Inventory Categories", description = "Categorias de productos del catalogo")
public class CategoryController {

    private final InventoryService inventoryService;

    @GetMapping
    @Operation(
            summary = "Listar categorias",
            description = "Retorna las categorias activas del catalogo para clasificar productos."
    )
    @ApiResponse(responseCode = "200", description = "Categorias encontradas")
    public ResponseEntity<List<CategoryResponseDTO>> getAllCategories() {
        return ResponseEntity.ok(
                inventoryService.getAllCategories()
                        .stream()
                        .map(CategoryResponseDTO::fromEntity)
                        .collect(Collectors.toList())
        );
    }

    @GetMapping("/{categoryId}")
    @Operation(
            summary = "Buscar categoria por ID",
            description = "Retorna una categoria especifica por su identificador."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Categoria encontrada"),
            @ApiResponse(responseCode = "404", description = "Categoria no encontrada")
    })
    public ResponseEntity<CategoryResponseDTO> getCategoryById(@PathVariable UUID categoryId) {
        Category category = inventoryService.getCategoryById(categoryId);
        return ResponseEntity.ok(CategoryResponseDTO.fromEntity(category));
    }

    @PostMapping
    @Operation(
            summary = "Crear categoria",
            description = "Crea una categoria para organizar productos del inventario."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Categoria creada"),
            @ApiResponse(responseCode = "400", description = "Datos invalidos"),
            @ApiResponse(responseCode = "409", description = "Categoria duplicada")
    })
    public ResponseEntity<CategoryResponseDTO> createCategory(@Valid @RequestBody CategoryRequestDTO request) {
        Category category = inventoryService.createCategory(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(CategoryResponseDTO.fromEntity(category));
    }

    @PutMapping("/{categoryId}")
    @Operation(
            summary = "Actualizar categoria",
            description = "Actualiza el nombre, imagen o estado de una categoria existente."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Categoria actualizada"),
            @ApiResponse(responseCode = "400", description = "Datos invalidos"),
            @ApiResponse(responseCode = "404", description = "Categoria no encontrada")
    })
    public ResponseEntity<CategoryResponseDTO> updateCategory(
            @PathVariable UUID categoryId,
            @Valid @RequestBody CategoryRequestDTO request
    ) {
        Category category = inventoryService.updateCategory(categoryId, request);
        return ResponseEntity.ok(CategoryResponseDTO.fromEntity(category));
    }
}