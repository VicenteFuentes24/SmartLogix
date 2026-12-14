package com.fullstack.inventory.service;

import com.fullstack.inventory.dto.ProductRequestDTO;
import com.fullstack.inventory.dto.StockCheckResponseDTO;
import com.fullstack.inventory.event.LowStockEvent;
import com.fullstack.inventory.model.Category;
import com.fullstack.inventory.model.Product;
import com.fullstack.inventory.model.StockMovement;
import com.fullstack.inventory.repository.CategoryRepository;
import com.fullstack.inventory.repository.ProductRepository;
import com.fullstack.inventory.repository.StockMovementRepository;
import com.fullstack.inventory.service.impl.InventoryServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class InventoryServiceImplTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private StockMovementRepository stockMovementRepository;

    @Mock
    private CategoryRepository categoryRepository;

    @Mock
    private ApplicationEventPublisher eventPublisher;

    @InjectMocks
    private InventoryServiceImpl inventoryService;

    @Test
    void createProduct_whenSkuIsUnique_savesProductAndMovement() {
        // Arrange
        ProductRequestDTO request = productRequest(10, 3);
        when(productRepository.findBySku("SLX-001")).thenReturn(Optional.empty());
        when(categoryRepository.findBySlug("tecnologia")).thenReturn(Optional.of(category("Tecnologia", "tecnologia")));
        when(productRepository.save(any(Product.class))).thenAnswer(invocation -> {
            Product product = invocation.getArgument(0);
            product.setId(UUID.randomUUID());
            return product;
        });

        // Act
        Product result = inventoryService.createProduct(request);

        // Assert
        assertEquals("Router Pro", result.getName());
        assertEquals("SLX-001", result.getSku());
        assertTrue(result.getActive());
        verify(stockMovementRepository).save(any(StockMovement.class));
    }

    @Test
    void createProduct_whenSkuExists_throwsConflict() {
        // Arrange
        ProductRequestDTO request = productRequest(10, 3);
        when(productRepository.findBySku("SLX-001")).thenReturn(Optional.of(product(10, 3, true)));

        // Act
        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> inventoryService.createProduct(request)
        );

        // Assert
        assertEquals(409, exception.getStatusCode().value());
    }

    @Test
    void checkStock_whenProductHasEnoughStock_returnsAvailable() {
        // Arrange
        UUID productId = UUID.randomUUID();
        when(productRepository.findById(productId)).thenReturn(Optional.of(product(8, 3, true)));

        // Act
        StockCheckResponseDTO result = inventoryService.checkStock(productId, 2);

        // Assert
        assertTrue(result.isAvailable());
        assertEquals(8, result.getCurrentStock());
        assertEquals(2, result.getRequestedQuantity());
    }

    @Test
    void discountStock_whenStockIsInsufficient_throwsConflict() {
        // Arrange
        UUID productId = UUID.randomUUID();
        when(productRepository.findById(productId)).thenReturn(Optional.of(product(1, 3, true)));

        // Act
        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> inventoryService.discountStock(productId, 2)
        );

        // Assert
        assertEquals(409, exception.getStatusCode().value());
    }

    @Test
    void discountStock_whenStockBecomesLow_publishesLowStockEvent() {
        // Arrange
        UUID productId = UUID.randomUUID();
        Product product = product(4, 3, true);
        product.setId(productId);
        when(productRepository.findById(productId)).thenReturn(Optional.of(product));
        when(productRepository.save(any(Product.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // Act
        Product result = inventoryService.discountStock(productId, 2);

        // Assert
        assertEquals(2, result.getStock());
        verify(eventPublisher).publishEvent(any(LowStockEvent.class));
        verify(stockMovementRepository).save(any(StockMovement.class));
    }

    @Test
    void checkStock_whenProductInactive_returnsUnavailable() {
        // Arrange
        UUID productId = UUID.randomUUID();
        when(productRepository.findById(productId)).thenReturn(Optional.of(product(8, 3, false)));

        // Act
        StockCheckResponseDTO result = inventoryService.checkStock(productId, 2);

        // Assert
        assertFalse(result.isAvailable());
    }

    private ProductRequestDTO productRequest(int stock, int minimumStock) {
        ProductRequestDTO request = new ProductRequestDTO();
        request.setName(" Router Pro ");
        request.setSku("SLX-001");
        request.setStock(stock);
        request.setMinimumStock(minimumStock);
        request.setPrice(new BigDecimal("24990.00"));
        request.setImageUrl("https://smartlogix.cl/router.jpg");
        return request;
    }

    private Category category(String name, String slug) {
        return Category.builder()
                .id(UUID.randomUUID())
                .name(name)
                .slug(slug)
                .active(true)
                .build();
    }

    private Product product(int stock, int minimumStock, boolean active) {
        return Product.builder()
                .id(UUID.randomUUID())
                .name("Router Pro")
                .sku("SLX-001")
                .stock(stock)
                .minimumStock(minimumStock)
                .price(new BigDecimal("24990.00"))
                .imageUrl("https://smartlogix.cl/router.jpg")
                .active(active)
                .build();
    }
}
