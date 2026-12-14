package com.fullstack.notifications.service;

import com.fullstack.notifications.dto.LowStockNotificationRequest;
import com.fullstack.notifications.dto.NotificationEventDTO;
import com.fullstack.notifications.model.Notification;

import java.util.List;

public interface NotificationService {

    Notification createNotification(Notification notification);

    Notification createFromEvent(NotificationEventDTO event);

    Notification createLowStockNotification(LowStockNotificationRequest request);

    List<Notification> listVisibleForUser(String userId, String role);

    List<Notification> listUnreadForUser(String userId, String role);

    long countUnreadForUser(String userId, String role);

    Notification markAsRead(String notificationId, String userId, String role);

    List<Notification> markAllAsRead(String userId, String role);

    List<Notification> listAllForAdmin();

    default List<Notification> getAllNotifications() {
        return listAllForAdmin();
    }

    default List<Notification> getUnreadNotifications() {
        return listUnreadForUser(null, "ADMIN");
    }

    default Notification markAsRead(String notificationId) {
        return markAsRead(notificationId, null, "ADMIN");
    }
}
