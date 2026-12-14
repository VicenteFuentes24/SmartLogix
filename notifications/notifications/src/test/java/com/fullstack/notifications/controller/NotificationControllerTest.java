package com.fullstack.notifications.controller;

import com.fullstack.notifications.model.Notification;
import com.fullstack.notifications.service.NotificationService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.LocalDateTime;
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

class NotificationControllerTest {

    private NotificationService notificationService;
    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        notificationService = mock(NotificationService.class);
        mockMvc = MockMvcBuilders.standaloneSetup(new NotificationController(notificationService)).build();
    }

    @Test
    void createLowStockNotification_returnsResponseDto() throws Exception {
        UUID productId = UUID.randomUUID();
        Notification notification = notification("n-1", productId, false);
        when(notificationService.createLowStockNotification(any())).thenReturn(notification);
        String json = """
                {
                  "productId": "%s",
                  "productName": "Router Pro",
                  "sku": "SLX-001",
                  "currentStock": 2,
                  "minimumStock": 5
                }
                """.formatted(productId);

        var result = mockMvc.perform(post("/api/notifications/low-stock")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json));

        result.andExpect(status().isCreated())
                .andExpect(jsonPath("$.type").value("LOW_STOCK_DETECTED"))
                .andExpect(jsonPath("$.productId").value(productId.toString()));
    }

    @Test
    void listVisibleNotifications_returnsDtoList() throws Exception {
        String userId = UUID.randomUUID().toString();
        when(notificationService.listVisibleForUser(userId, "CLIENT"))
                .thenReturn(List.of(notification("n-1", UUID.randomUUID(), false)));

        var result = mockMvc.perform(get("/api/notifications")
                .header("X-User-Id", userId)
                .header("X-Role", "USER")
                .header("X-Original-Role", "CLIENT"));

        result.andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].title").value("Stock bajo detectado"));
    }

    @Test
    void countUnreadNotifications_returnsCountObject() throws Exception {
        String userId = UUID.randomUUID().toString();
        when(notificationService.countUnreadForUser(userId, "CLIENT")).thenReturn(2L);

        var result = mockMvc.perform(get("/api/notifications/unread/count")
                .header("X-User-Id", userId)
                .header("X-Original-Role", "CLIENT"));

        result.andExpect(status().isOk())
                .andExpect(jsonPath("$.count").value(2));
    }

    @Test
    void markAsRead_returnsUpdatedNotification() throws Exception {
        String notificationId = "n-1";
        String userId = UUID.randomUUID().toString();
        Notification notification = notification(notificationId, UUID.randomUUID(), true);
        when(notificationService.markAsRead(notificationId, userId, "CLIENT")).thenReturn(notification);

        var result = mockMvc.perform(patch("/api/notifications/{notificationId}/read", notificationId)
                .header("X-User-Id", userId)
                .header("X-Original-Role", "CLIENT"));

        result.andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(notificationId))
                .andExpect(jsonPath("$.read").value(true));
    }

    @Test
    void adminAll_whenAdmin_returnsAllNotifications() throws Exception {
        when(notificationService.listAllForAdmin()).thenReturn(List.of(notification("n-1", UUID.randomUUID(), false)));

        var result = mockMvc.perform(get("/api/notifications/admin/all")
                .header("X-User-Id", UUID.randomUUID().toString())
                .header("X-Original-Role", "ADMIN"));

        result.andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));
    }

    private Notification notification(String id, UUID productId, boolean read) {
        return Notification.builder()
                .id(id)
                .type("LOW_STOCK_DETECTED")
                .title("Stock bajo detectado")
                .message("Producto Router Pro con stock bajo")
                .productId(productId)
                .productName("Router Pro")
                .sku("SLX-001")
                .currentStock(2)
                .minimumStock(5)
                .targetRole("ADMIN")
                .sourceService("Inventory")
                .entityId(productId.toString())
                .read(read)
                .createdAt(LocalDateTime.now())
                .build();
    }
}
