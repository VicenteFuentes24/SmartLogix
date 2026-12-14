package com.fullstack.inventory.controller;

import com.fullstack.inventory.dto.ProductRequestDTO;
import com.fullstack.inventory.dto.ProductResponseDTO;
import com.fullstack.inventory.dto.StockCheckResponseDTO;
import com.fullstack.inventory.model.Product;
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
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/inventory/products")
@RequiredArgsConstructor
@Tag(name = "Inventory", description = "Catalogo de productos, imagenes, categorias y control de stock")
public class InventoryController {

    private final InventoryService inventoryService;

    @PostMapping
    @Operation(summary = "Crear producto", description = "Registra un producto con ProductRequestDTO y responde ProductResponseDTO.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Producto creado"),
            @ApiResponse(responseCode = "400", description = "Datos invalidos"),
            @ApiResponse(responseCode = "409", description = "SKU duplicado")
    })
    public ResponseEntity<ProductResponseDTO> createProduct(
            @Valid @RequestBody ProductRequestDTO request
    ) {
        Product product = inventoryService.createProduct(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ProductResponseDTO.fromEntity(product));
    }

    @PutMapping("/{productId}")
    @Operation(summary = "Actualizar producto", description = "Actualiza datos, precio, stock minimo, imagen y categoria del producto.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Producto actualizado"),
            @ApiResponse(responseCode = "400", description = "Datos invalidos"),
            @ApiResponse(responseCode = "404", description = "Producto no encontrado")
    })
    public ResponseEntity<ProductResponseDTO> updateProduct(
            @PathVariable UUID productId,
            @Valid @RequestBody ProductRequestDTO request
    ) {
        Product product = inventoryService.updateProduct(productId, request);
        return ResponseEntity.ok(ProductResponseDTO.fromEntity(product));
    }

    @PatchMapping("/{productId}/deactivate")
    @Operation(summary = "Desactivar producto", description = "Marca un producto como inactivo sin eliminarlo de la base de datos.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Producto desactivado"),
            @ApiResponse(responseCode = "404", description = "Producto no encontrado")
    })
    public ResponseEntity<ProductResponseDTO> deactivateProduct(
            @PathVariable UUID productId
    ) {
        Product product = inventoryService.deactivateProduct(productId);
        return ResponseEntity.ok(ProductResponseDTO.fromEntity(product));
    }

    @GetMapping
    @Operation(summary = "Listar productos", description = "Retorna productos del catalogo como lista de ProductResponseDTO.")
    @ApiResponse(responseCode = "200", description = "Productos encontrados")
    public ResponseEntity<List<ProductResponseDTO>> getAllProducts() {
        return ResponseEntity.ok(
                inventoryService.getAllProducts()
                        .stream()
                        .map(ProductResponseDTO::fromEntity)
                        .collect(Collectors.toList())
        );
    }

    @GetMapping("/{productId}")
    @Operation(summary = "Buscar producto por ID", description = "Retorna el producto solicitado como ProductResponseDTO.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Producto encontrado"),
            @ApiResponse(responseCode = "404", description = "Producto no encontrado")
    })
    public ResponseEntity<ProductResponseDTO> getProductById(
            @PathVariable UUID productId
    ) {
        Product product = inventoryService.getProductById(productId);
        return ResponseEntity.ok(ProductResponseDTO.fromEntity(product));
    }

    @GetMapping("/{productId}/check-stock")
    @Operation(summary = "Verificar stock", description = "Valida disponibilidad para una cantidad y responde StockCheckResponseDTO.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Stock evaluado"),
            @ApiResponse(responseCode = "404", description = "Producto no encontrado")
    })
    public ResponseEntity<StockCheckResponseDTO> checkStock(
            @PathVariable UUID productId,
            @RequestParam Integer quantity
    ) {
        return ResponseEntity.ok(inventoryService.checkStock(productId, quantity));
    }

    @PatchMapping("/{productId}/discount")
    @Operation(summary = "Descontar stock", description = "Descuenta stock y dispara observador/evento si el producto queda bajo minimo.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Stock descontado"),
            @ApiResponse(responseCode = "404", description = "Producto no encontrado"),
            @ApiResponse(responseCode = "409", description = "Stock insuficiente")
    })
    public ResponseEntity<ProductResponseDTO> discountStock(
            @PathVariable UUID productId,
            @RequestParam Integer quantity
    ) {
        Product product = inventoryService.discountStock(productId, quantity);
        return ResponseEntity.ok(ProductResponseDTO.fromEntity(product));
    }

    @PatchMapping("/{productId}/add")
    @Operation(summary = "Agregar stock", description = "Aumenta existencias de un producto.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Stock actualizado"),
            @ApiResponse(responseCode = "404", description = "Producto no encontrado")
    })
    public ResponseEntity<ProductResponseDTO> addStock(
            @PathVariable UUID productId,
            @RequestParam Integer quantity
    ) {
        Product product = inventoryService.addStock(productId, quantity);
        return ResponseEntity.ok(ProductResponseDTO.fromEntity(product));
    }

    @GetMapping("/low-stock")
    @Operation(summary = "Listar productos con stock bajo", description = "Retorna productos cuyo stock esta en o bajo el minimo configurado.")
    @ApiResponse(responseCode = "200", description = "Productos con stock bajo")
    public ResponseEntity<List<ProductResponseDTO>> getLowStockProducts() {
        return ResponseEntity.ok(
                inventoryService.getLowStockProducts()
                        .stream()
                        .map(ProductResponseDTO::fromEntity)
                        .collect(Collectors.toList())
        );
    }
}
