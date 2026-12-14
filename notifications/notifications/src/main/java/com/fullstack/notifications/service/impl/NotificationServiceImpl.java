package com.fullstack.notifications.service.impl;

import com.fullstack.notifications.dto.LowStockNotificationRequest;
import com.fullstack.notifications.dto.NotificationEventDTO;
import com.fullstack.notifications.model.Notification;
import com.fullstack.notifications.repository.NotificationRepository;
import com.fullstack.notifications.service.NotificationService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

@Service
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationServiceImpl(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @Override
    public Notification createNotification(Notification notification) {
        if (isBlank(notification.getId())) {
            notification.setId(UUID.randomUUID().toString());
        }

        if (notification.getCreatedAt() == null) {
            notification.setCreatedAt(LocalDateTime.now());
        }

        if (notification.getRead() == null) {
            notification.setRead(false);
        }

        if (notification.getMetadata() == null) {
            notification.setMetadata(new LinkedHashMap<>());
        }

        return notificationRepository.save(notification);
    }

    @Override
    public Notification createFromEvent(NotificationEventDTO event) {
        String eventType = cleanOrDefault(event.getEventType(), "notification.created");
        Map<String, String> metadata = event.getMetadata() == null
                ? new LinkedHashMap<>()
                : new LinkedHashMap<>(event.getMetadata());

        Notification notification = Notification.builder()
                .type(normalizeType(eventType))
                .title(cleanOrDefault(event.getTitle(), defaultTitle(eventType)))
                .message(cleanOrDefault(event.getMessage(), defaultMessage(eventType)))
                .targetUserId(cleanNullable(event.getTargetUserId()))
                .targetRole(cleanNullable(event.getTargetRole()))
                .sourceService(cleanOrDefault(event.getSourceService(), "Notifications"))
                .entityId(cleanNullable(event.getEntityId()))
                .metadata(metadata)
                .createdAt(event.getOccurredAt())
                .read(false)
                .build();

        applyLowStockLegacyFields(notification, metadata);
        return createNotification(notification);
    }

    @Override
    public Notification createLowStockNotification(LowStockNotificationRequest request) {
        Map<String, String> metadata = new LinkedHashMap<>();
        metadata.put("productId", request.getProductId().toString());
        metadata.put("productName", request.getProductName());
        metadata.put("sku", request.getSku());
        metadata.put("currentStock", String.valueOf(request.getCurrentStock()));
        metadata.put("minimumStock", String.valueOf(request.getMinimumStock()));

        NotificationEventDTO event = NotificationEventDTO.builder()
                .eventType("low.stock.detected")
                .sourceService("Inventory")
                .targetRole("ADMIN")
                .title("Stock bajo detectado")
                .message("Producto " + request.getProductName()
                        + " (SKU " + request.getSku() + ") tiene stock "
                        + request.getCurrentStock() + " y minimo " + request.getMinimumStock())
                .entityId(request.getProductId().toString())
                .metadata(metadata)
                .occurredAt(LocalDateTime.now())
                .build();

        return createFromEvent(event);
    }

    @Override
    public List<Notification> listVisibleForUser(String userId, String role) {
        return sortedNotifications().stream()
                .filter(notification -> isVisible(notification, userId, role))
                .toList();
    }

    @Override
    public List<Notification> listUnreadForUser(String userId, String role) {
        return listVisibleForUser(userId, role).stream()
                .filter(notification -> !Boolean.TRUE.equals(notification.getRead()))
                .toList();
    }

    @Override
    public long countUnreadForUser(String userId, String role) {
        return listUnreadForUser(userId, role).size();
    }

    @Override
    public Notification markAsRead(String notificationId, String userId, String role) {
        Notification notification = findNotification(notificationId);

        if (!isVisible(notification, userId, role)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "No tienes permiso para modificar esta notificacion"
            );
        }

        notification.setRead(true);
        return notificationRepository.save(notification);
    }

    @Override
    public List<Notification> markAllAsRead(String userId, String role) {
        List<Notification> updated = new ArrayList<>();

        for (Notification notification : listVisibleForUser(userId, role)) {
            if (!Boolean.TRUE.equals(notification.getRead())) {
                notification.setRead(true);
                updated.add(notificationRepository.save(notification));
            }
        }

        return updated;
    }

    @Override
    public List<Notification> listAllForAdmin() {
        return sortedNotifications();
    }

    private Notification findNotification(String notificationId) {
        return notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Notificacion no encontrada con ID: " + notificationId
                ));
    }

    private List<Notification> sortedNotifications() {
        List<Notification> notifications = new ArrayList<>();
        notificationRepository.findAll().forEach(notifications::add);
        notifications.sort((left, right) -> {
            if (left.getCreatedAt() == null && right.getCreatedAt() == null) return 0;
            if (left.getCreatedAt() == null) return 1;
            if (right.getCreatedAt() == null) return -1;
            return right.getCreatedAt().compareTo(left.getCreatedAt());
        });
        return notifications;
    }

    private boolean isVisible(Notification notification, String userId, String role) {
        String targetRole = cleanNullable(notification.getTargetRole());
        String targetUserId = cleanNullable(notification.getTargetUserId());

        if (isAdmin(role)) {
            return isBlank(targetUserId) && (isBlank(targetRole) || "ADMIN".equalsIgnoreCase(targetRole));
        }

        return !isBlank(userId)
                && userId.equals(targetUserId)
                && !"ADMIN".equalsIgnoreCase(targetRole);
    }

    private boolean isAdmin(String role) {
        return "ADMIN".equalsIgnoreCase(cleanNullable(role));
    }

    private void applyLowStockLegacyFields(Notification notification, Map<String, String> metadata) {
        if (!"LOW_STOCK_DETECTED".equals(notification.getType()) && !"LOW_STOCK".equals(notification.getType())) {
            return;
        }

        notification.setProductName(metadata.get("productName"));
        notification.setSku(metadata.get("sku"));
        notification.setCurrentStock(toInteger(metadata.get("currentStock")));
        notification.setMinimumStock(toInteger(metadata.get("minimumStock")));

        String productId = metadata.get("productId");
        if (!isBlank(productId)) {
            try {
                notification.setProductId(UUID.fromString(productId));
            } catch (IllegalArgumentException ignored) {
                // entityId queda como respaldo cuando el UUID no es valido.
            }
        }
    }

    private Integer toInteger(String value) {
        if (isBlank(value)) return null;
        try {
            return Integer.valueOf(value);
        } catch (NumberFormatException exception) {
            return null;
        }
    }

    private String normalizeType(String eventType) {
        return cleanOrDefault(eventType, "notification.created")
                .toUpperCase(Locale.ROOT)
                .replace('.', '_')
                .replace('-', '_');
    }

    private String defaultTitle(String eventType) {
        return "Evento SmartLogix";
    }

    private String defaultMessage(String eventType) {
        return "Evento " + eventType + " recibido correctamente.";
    }

    private String cleanOrDefault(String value, String fallback) {
        String clean = cleanNullable(value);
        return clean == null ? fallback : clean;
    }

    private String cleanNullable(String value) {
        if (value == null) return null;
        String clean = value.trim();
        return clean.isEmpty() ? null : clean;
    }

    private boolean isBlank(String value) {
        return cleanNullable(value) == null;
    }
}
