package com.fullstack.inventory.controller;

import com.fullstack.inventory.dto.StockCheckResponseDTO;
import com.fullstack.inventory.model.Product;
import com.fullstack.inventory.service.InventoryService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import static org.hamcrest.Matchers.hasSize;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class InventoryControllerTest {

    private InventoryService inventoryService;
    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        inventoryService = mock(InventoryService.class);
        mockMvc = MockMvcBuilders.standaloneSetup(new InventoryController(inventoryService)).build();
    }

    @Test
    void createProduct_returnsProductResponseDto() throws Exception {
        // Arrange
        UUID productId = UUID.randomUUID();
        when(inventoryService.createProduct(any())).thenReturn(product(productId, 10, 3));
        String json = """
                {
                  "name": "Router Pro",
                  "sku": "SLX-001",
                  "stock": 10,
                  "minimumStock": 3,
                  "price": 24990,
                  "imageUrl": "https://smartlogix.cl/router.jpg"
                }
                """;

        // Act
        var result = mockMvc.perform(post("/api/inventory/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json));

        // Assert
        result.andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(productId.toString()))
                .andExpect(jsonPath("$.name").value("Router Pro"))
                .andExpect(jsonPath("$.lowStock").value(false));
    }

    @Test
    void getAllProducts_returnsProductResponseDtos() throws Exception {
        // Arrange
        when(inventoryService.getAllProducts()).thenReturn(List.of(product(UUID.randomUUID(), 2, 3)));

        // Act
        var result = mockMvc.perform(get("/api/inventory/products"));

        // Assert
        result.andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].lowStock").value(true));
    }

    @Test
    void checkStock_returnsStockCheckResponseDto() throws Exception {
        // Arrange
        UUID productId = UUID.randomUUID();
        when(inventoryService.checkStock(productId, 2)).thenReturn(new StockCheckResponseDTO(true, 10, 2));

        // Act
        var result = mockMvc.perform(get("/api/inventory/products/{productId}/check-stock", productId)
                        .param("quantity", "2"));

        // Assert
        result.andExpect(status().isOk())
                .andExpect(jsonPath("$.available").value(true))
                .andExpect(jsonPath("$.currentStock").value(10));
    }

    @Test
    void discountStock_returnsUpdatedProductResponseDto() throws Exception {
        // Arrange
        UUID productId = UUID.randomUUID();
        when(inventoryService.discountStock(productId, 2)).thenReturn(product(productId, 8, 3));

        // Act
        var result = mockMvc.perform(patch("/api/inventory/products/{productId}/discount", productId)
                        .param("quantity", "2"));

        // Assert
        result.andExpect(status().isOk())
                .andExpect(jsonPath("$.stock").value(8));
    }

    private Product product(UUID id, int stock, int minimumStock) {
        return Product.builder()
                .id(id)
                .name("Router Pro")
                .sku("SLX-001")
                .stock(stock)
                .minimumStock(minimumStock)
                .price(new BigDecimal("24990.00"))
                .imageUrl("https://smartlogix.cl/router.jpg")
                .active(true)
                .build();
    }
}
