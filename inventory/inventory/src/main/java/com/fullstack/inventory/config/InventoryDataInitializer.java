package com.fullstack.inventory.config;

import com.fullstack.inventory.model.Category;
import com.fullstack.inventory.model.Product;
import com.fullstack.inventory.repository.CategoryRepository;
import com.fullstack.inventory.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.text.Normalizer;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;

@Component
public class InventoryDataInitializer implements CommandLineRunner {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    public InventoryDataInitializer(CategoryRepository categoryRepository, ProductRepository productRepository) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        Map<String, Category> categories = ensureBaseCategories();

        productRepository.findAll().forEach(product -> {
            if (product.getCategory() != null) {
                return;
            }

            String slug = detectCategorySlug(product);
            Category category = categories.getOrDefault(slug, categories.get("tecnologia"));
            product.setCategory(category);
            productRepository.save(product);
        });
    }

    private Map<String, Category> ensureBaseCategories() {
        Map<String, String[]> defaults = new LinkedHashMap<>();
        defaults.put("tecnologia", new String[] { "Tecnología", "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80" });
        defaults.put("ropa", new String[] { "Ropa", "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=900&q=80" });
        defaults.put("calzado", new String[] { "Calzado", "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80" });
        defaults.put("accesorios", new String[] { "Accesorios", "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80" });
        defaults.put("hogar", new String[] { "Hogar", "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80" });

        Map<String, Category> categories = new LinkedHashMap<>();
        defaults.forEach((slug, data) -> {
            Category category = categoryRepository.findBySlug(slug)
                    .orElseGet(() -> categoryRepository.save(Category.builder()
                            .name(data[0])
                            .slug(slug)
                            .imageUrl(data[1])
                            .active(true)
                            .build()));

            boolean changed = false;
            if (category.getImageUrl() == null || category.getImageUrl().isBlank()) {
                category.setImageUrl(data[1]);
                changed = true;
            }
            if (category.getActive() == null) {
                category.setActive(true);
                changed = true;
            }
            categories.put(slug, changed ? categoryRepository.save(category) : category);
        });
        return categories;
    }

    private String detectCategorySlug(Product product) {
        String text = normalize((product.getName() == null ? "" : product.getName()) + " " + (product.getSku() == null ? "" : product.getSku()));

        if (containsAny(text, "zapato", "zapatilla", "calzado")) {
            return "calzado";
        }
        if (containsAny(text, "gorro", "mochila", "lente", "reloj pulsera", "accesorio")) {
            return "accesorios";
        }
        if (containsAny(text, "polera", "chaqueta", "jeans", "pantalon", "camisa", "hoodie", "ropa")) {
            return "ropa";
        }
        if (containsAny(text, "mesa", "silla", "ventilador", "vaso", "sofa", "sillon", "cafetera", "taza", "hogar")) {
            return "hogar";
        }
        return "tecnologia";
    }

    private boolean containsAny(String text, String... words) {
        for (String word : words) {
            if (text.contains(word)) {
                return true;
            }
        }
        return false;
    }

    private String normalize(String value) {
        return Normalizer.normalize(value == null ? "" : value, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT);
    }
}