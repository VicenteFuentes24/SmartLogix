package com.fullstack.inventory.client;

import com.fullstack.inventory.event.LowStockEvent;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.util.UUID;

@Component
public class NotificationClient {

    private final RestTemplate restTemplate;

    @Value("${notifications.base-url:http://localhost:8086/api/notifications}")
    private String notificationsBaseUrl;

    public NotificationClient(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    public void notifyLowStock(LowStockEvent event) {
        try {
            LowStockNotificationRequest request = new LowStockNotificationRequest(
                    event.getProductId(),
                    event.getProductName(),
                    event.getSku(),
                    event.getCurrentStock(),
                    event.getMinimumStock()
            );

            restTemplate.postForObject(
                    notificationsBaseUrl + "/low-stock",
                    request,
                    Void.class
            );
        } catch (RestClientException exception) {
            System.out.println("INVENTORY OBSERVER: Notifications MS no disponible");
        }
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LowStockNotificationRequest {
        private UUID productId;
        private String productName;
        private String sku;
        private Integer currentStock;
        private Integer minimumStock;
    }
}