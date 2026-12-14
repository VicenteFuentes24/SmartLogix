package com.fullstack.notifications.service;

import com.fullstack.notifications.dto.LowStockNotificationRequest;
import com.fullstack.notifications.dto.NotificationEventDTO;
import com.fullstack.notifications.model.Notification;
import com.fullstack.notifications.repository.NotificationRepository;
import com.fullstack.notifications.service.impl.NotificationServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class NotificationServiceImplTest {

    @Mock
    private NotificationRepository notificationRepository;

    @InjectMocks
    private NotificationServiceImpl notificationService;

    @Test
    void createLowStockNotification_buildsAdminNotification() {
        LowStockNotificationRequest request = lowStockRequest();
        when(notificationRepository.save(any(Notification.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Notification result = notificationService.createLowStockNotification(request);

        assertEquals("LOW_STOCK_DETECTED", result.getType());
        assertEquals("ADMIN", result.getTargetRole());
        assertEquals("Stock bajo detectado", result.getTitle());
        assertTrue(result.getMessage().contains("SKU SLX-001"));
        assertFalse(result.getRead());
        assertNotNull(result.getId());
        verify(notificationRepository).save(any(Notification.class));
    }

    @Test
    void createFromEvent_buildsUserNotification() {
        when(notificationRepository.save(any(Notification.class))).thenAnswer(invocation -> invocation.getArgument(0));
        String userId = UUID.randomUUID().toString();

        Notification result = notificationService.createFromEvent(NotificationEventDTO.builder()
                .eventType("order.created")
                .sourceService("Orders")
                .targetUserId(userId)
                .title("Pedido creado")
                .message("Pedido creado correctamente")
                .entityId("order-1")
                .metadata(Map.of("orderId", "order-1"))
                .build());

        assertEquals("ORDER_CREATED", result.getType());
        assertEquals(userId, result.getTargetUserId());
        assertEquals("Orders", result.getSourceService());
    }

    @Test
    void listUnreadForUser_filtersByTargetUserAndReadFlag() {
        String userId = UUID.randomUUID().toString();
        Notification visible = notification("1", userId, null, false, LocalDateTime.now());
        Notification read = notification("2", userId, null, true, LocalDateTime.now().minusMinutes(1));
        Notification otherUser = notification("3", UUID.randomUUID().toString(), null, false, LocalDateTime.now().minusMinutes(2));
        Notification admin = notification("4", null, "ADMIN", false, LocalDateTime.now().minusMinutes(3));
        when(notificationRepository.findAll()).thenReturn(List.of(visible, read, otherUser, admin));

        List<Notification> result = notificationService.listUnreadForUser(userId, "CLIENT");

        assertEquals(1, result.size());
        assertEquals("1", result.get(0).getId());
        assertEquals(1, notificationService.countUnreadForUser(userId, "CLIENT"));
    }

    @Test
    void listVisibleForAdmin_returnsAdminAndGlobalOnly() {
        Notification admin = notification("1", null, "ADMIN", false, LocalDateTime.now());
        Notification global = notification("2", null, null, false, LocalDateTime.now().minusMinutes(1));
        Notification user = notification("3", UUID.randomUUID().toString(), null, false, LocalDateTime.now().minusMinutes(2));
        when(notificationRepository.findAll()).thenReturn(List.of(user, global, admin));

        List<Notification> result = notificationService.listVisibleForUser(UUID.randomUUID().toString(), "ADMIN");

        assertEquals(List.of("1", "2"), result.stream().map(Notification::getId).toList());
    }

    @Test
    void markAsRead_whenVisible_updatesReadFlag() {
        String userId = UUID.randomUUID().toString();
        Notification notification = notification("n-1", userId, null, false, LocalDateTime.now());
        when(notificationRepository.findById("n-1")).thenReturn(Optional.of(notification));
        when(notificationRepository.save(any(Notification.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Notification result = notificationService.markAsRead("n-1", userId, "CLIENT");

        assertTrue(result.getRead());
        verify(notificationRepository).save(notification);
    }

    @Test
    void markAsRead_whenBelongsToOtherUser_throwsForbidden() {
        String currentUserId = UUID.randomUUID().toString();
        Notification notification = notification("n-1", UUID.randomUUID().toString(), null, false, LocalDateTime.now());
        when(notificationRepository.findById("n-1")).thenReturn(Optional.of(notification));

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> notificationService.markAsRead("n-1", currentUserId, "CLIENT")
        );

        assertEquals(403, exception.getStatusCode().value());
    }

    @Test
    void markAsRead_whenMissing_throwsNotFound() {
        when(notificationRepository.findById("missing")).thenReturn(Optional.empty());

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> notificationService.markAsRead("missing", UUID.randomUUID().toString(), "CLIENT")
        );

        assertEquals(404, exception.getStatusCode().value());
    }

    @Test
    void markAllAsRead_updatesOnlyVisibleUnreadNotifications() {
        String userId = UUID.randomUUID().toString();
        Notification unread = notification("1", userId, null, false, LocalDateTime.now());
        Notification otherUser = notification("2", UUID.randomUUID().toString(), null, false, LocalDateTime.now());
        when(notificationRepository.findAll()).thenReturn(List.of(unread, otherUser));
        when(notificationRepository.save(any(Notification.class))).thenAnswer(invocation -> invocation.getArgument(0));

        List<Notification> result = notificationService.markAllAsRead(userId, "CLIENT");

        assertEquals(1, result.size());
        assertTrue(result.get(0).getRead());
    }

    private Notification notification(String id, String targetUserId, String targetRole, boolean read, LocalDateTime createdAt) {
        return Notification.builder()
                .id(id)
                .type("INFO")
                .title("Titulo")
                .message("Mensaje")
                .targetUserId(targetUserId)
                .targetRole(targetRole)
                .read(read)
                .createdAt(createdAt)
                .build();
    }

    private LowStockNotificationRequest lowStockRequest() {
        LowStockNotificationRequest request = new LowStockNotificationRequest();
        request.setProductId(UUID.randomUUID());
        request.setProductName("Router Pro");
        request.setSku("SLX-001");
        request.setCurrentStock(2);
        request.setMinimumStock(5);
        return request;
    }
}
