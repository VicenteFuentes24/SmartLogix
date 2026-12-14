package com.fullstack.inventory.service.impl;

import com.fullstack.inventory.dto.CategoryRequestDTO;
import com.fullstack.inventory.dto.ProductRequestDTO;
import com.fullstack.inventory.dto.StockCheckResponseDTO;
import com.fullstack.inventory.event.LowStockEvent;
import com.fullstack.inventory.model.Category;
import com.fullstack.inventory.model.Product;
import com.fullstack.inventory.model.StockMovement;
import com.fullstack.inventory.repository.CategoryRepository;
import com.fullstack.inventory.repository.ProductRepository;
import com.fullstack.inventory.repository.StockMovementRepository;
import com.fullstack.inventory.service.InventoryService;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.text.Normalizer;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class InventoryServiceImpl implements InventoryService {

    private static final int MAX_STOCK = 999_999;

    private final ProductRepository productRepository;
    private final StockMovementRepository stockMovementRepository;
    private final CategoryRepository categoryRepository;
    private final ApplicationEventPublisher eventPublisher;

    public InventoryServiceImpl(
            ProductRepository productRepository,
            StockMovementRepository stockMovementRepository,
            CategoryRepository categoryRepository,
            ApplicationEventPublisher eventPublisher
    ) {
        this.productRepository = productRepository;
        this.stockMovementRepository = stockMovementRepository;
        this.categoryRepository = categoryRepository;
        this.eventPublisher = eventPublisher;
    }

    @Override
    public Product createProduct(ProductRequestDTO request) {
        validateProductStock(request);

        productRepository.findBySku(request.getSku().trim()).ifPresent(product -> {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Ya existe un producto con el SKU: " + request.getSku()
            );
        });

        Product product = Product.builder()
                .name(request.getName().trim())
                .sku(request.getSku().trim())
                .stock(request.getStock())
                .minimumStock(request.getMinimumStock())
                .price(request.getPrice())
                .imageUrl(request.getImageUrl())
                .category(resolveCategory(request.getCategoryId()))
                .active(true)
                .build();

        Product savedProduct = productRepository.save(product);

        registerMovement(
                savedProduct.getId(),
                savedProduct.getStock(),
                "INITIAL",
                "Stock inicial del producto"
        );

        publishLowStockIfNeeded(savedProduct);

        return savedProduct;
    }

    @Override
    public Product updateProduct(UUID productId, ProductRequestDTO request) {
        validateProductStock(request);

        Product product = getProductById(productId);

        productRepository.findBySku(request.getSku().trim())
                .filter(existing -> !existing.getId().equals(productId))
                .ifPresent(existing -> {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT,
                            "Ya existe un producto con el SKU: " + request.getSku()
                    );
                });

        product.setName(request.getName().trim());
        product.setSku(request.getSku().trim());
        product.setStock(request.getStock());
        product.setMinimumStock(request.getMinimumStock());
        product.setPrice(request.getPrice());
        product.setImageUrl(request.getImageUrl());
        product.setCategory(resolveCategory(request.getCategoryId()));

        Product updatedProduct = productRepository.save(product);
        publishLowStockIfNeeded(updatedProduct);
        return updatedProduct;
    }

    @Override
    public Product deactivateProduct(UUID productId) {
        Product product = getProductById(productId);
        product.setActive(false);
        return productRepository.save(product);
    }

    @Override
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    @Override
    public Product getProductById(UUID productId) {
        return productRepository.findById(productId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Producto no encontrado con ID: " + productId
                ));
    }

    @Override
    public StockCheckResponseDTO checkStock(UUID productId, Integer quantity) {
        validatePositiveQuantity(quantity);
        Product product = getProductById(productId);

        boolean available = Boolean.TRUE.equals(product.getActive())
                && product.getStock() >= quantity;

        return new StockCheckResponseDTO(
                available,
                product.getStock(),
                quantity
        );
    }

    @Override
    public Product discountStock(UUID productId, Integer quantity) {
        validatePositiveQuantity(quantity);

        Product product = getProductById(productId);

        if (!Boolean.TRUE.equals(product.getActive())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El producto no esta activo"
            );
        }

        if (product.getStock() < quantity) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Stock insuficiente para el producto: " + product.getName()
            );
        }

        product.setStock(product.getStock() - quantity);

        Product updatedProduct = productRepository.save(product);

        registerMovement(
                updatedProduct.getId(),
                quantity,
                "OUT",
                "Descuento de stock por compra"
        );

        publishLowStockIfNeeded(updatedProduct);

        return updatedProduct;
    }

    @Override
    public Product addStock(UUID productId, Integer quantity) {
        validatePositiveQuantity(quantity);

        Product product = getProductById(productId);
        long nextStock = (long) product.getStock() + quantity;
        if (nextStock > MAX_STOCK) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El stock no puede superar " + MAX_STOCK + " unidades"
            );
        }

        product.setStock((int) nextStock);

        Product updatedProduct = productRepository.save(product);

        registerMovement(
                updatedProduct.getId(),
                quantity,
                "IN",
                "Ingreso manual de stock"
        );

        return updatedProduct;
    }

    @Override
    public List<Product> getLowStockProducts() {
        return productRepository.findAll()
                .stream()
                .filter(product -> product.getStock() <= product.getMinimumStock())
                .collect(Collectors.toList());
    }

    @Override
    public List<Category> getAllCategories() {
        return categoryRepository.findByActiveTrueOrderByNameAsc();
    }

    @Override
    public Category getCategoryById(UUID categoryId) {
        return categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Categoria no encontrada con ID: " + categoryId
                ));
    }

    @Override
    public Category createCategory(CategoryRequestDTO request) {
        String name = cleanCategoryName(request.getName());
        String slug = slugify(name);

        categoryRepository.findByNameIgnoreCase(name).ifPresent(existing -> {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe una categoria con ese nombre");
        });
        categoryRepository.findBySlug(slug).ifPresent(existing -> {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe una categoria con ese slug");
        });

        Category category = Category.builder()
                .name(name)
                .slug(slug)
                .imageUrl(cleanOptional(request.getImageUrl()))
                .active(request.getActive() == null || Boolean.TRUE.equals(request.getActive()))
                .build();

        return categoryRepository.save(category);
    }

    @Override
    public Category updateCategory(UUID categoryId, CategoryRequestDTO request) {
        Category category = getCategoryById(categoryId);
        String name = cleanCategoryName(request.getName());
        String slug = slugify(name);

        categoryRepository.findByNameIgnoreCase(name)
                .filter(existing -> !existing.getId().equals(categoryId))
                .ifPresent(existing -> {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe una categoria con ese nombre");
                });
        categoryRepository.findBySlug(slug)
                .filter(existing -> !existing.getId().equals(categoryId))
                .ifPresent(existing -> {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe una categoria con ese slug");
                });

        category.setName(name);
        category.setSlug(slug);
        category.setImageUrl(cleanOptional(request.getImageUrl()));
        if (request.getActive() != null) {
            category.setActive(request.getActive());
        }

        return categoryRepository.save(category);
    }

    private Category resolveCategory(UUID categoryId) {
        if (categoryId != null) {
            Category category = getCategoryById(categoryId);
            if (!Boolean.TRUE.equals(category.getActive())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La categoria seleccionada no esta activa");
            }
            return category;
        }

        return categoryRepository.findBySlug("tecnologia")
                .orElseGet(() -> categoryRepository.save(Category.builder()
                        .name("Tecnología")
                        .slug("tecnologia")
                        .active(true)
                        .build()));
    }

    private void registerMovement(UUID productId, Integer quantity, String type, String description) {
        try {
            StockMovement movement = StockMovement.builder()
                    .productId(productId)
                    .quantity(quantity)
                    .type(type)
                    .description(description)
                    .build();

            stockMovementRepository.save(movement);
        } catch (Exception exception) {
            System.out.println("INVENTORY: No se pudo registrar movimiento de stock: " + exception.getMessage());
        }
    }

    private void validateProductStock(ProductRequestDTO request) {
        if (request.getStock() != null && request.getStock() > MAX_STOCK) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El stock no puede superar " + MAX_STOCK + " unidades"
            );
        }

        if (request.getMinimumStock() != null && request.getMinimumStock() > MAX_STOCK) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El stock minimo no puede superar " + MAX_STOCK + " unidades"
            );
        }
    }

    private void validatePositiveQuantity(Integer quantity) {
        if (quantity == null || quantity <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La cantidad debe ser mayor a 0"
            );
        }

        if (quantity > MAX_STOCK) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La cantidad no puede superar " + MAX_STOCK + " unidades"
            );
        }
    }

    private void publishLowStockIfNeeded(Product product) {
        if (product.getStock() <= product.getMinimumStock()) {
            LowStockEvent event = new LowStockEvent(
                    product.getId(),
                    product.getName(),
                    product.getSku(),
                    product.getStock(),
                    product.getMinimumStock()
            );

            eventPublisher.publishEvent(event);
        }
    }

    private String cleanCategoryName(String name) {
        String clean = name == null ? "" : name.trim();
        if (clean.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El nombre de la categoria es obligatorio");
        }
        return clean;
    }

    private String cleanOptional(String value) {
        if (value == null || value.trim().isBlank()) {
            return null;
        }
        return value.trim();
    }

    private String slugify(String value) {
        String normalized = Normalizer.normalize(value == null ? "" : value, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT)
                .trim()
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-|-$)", "");
        return normalized.isBlank() ? "general" : normalized;
    }
}