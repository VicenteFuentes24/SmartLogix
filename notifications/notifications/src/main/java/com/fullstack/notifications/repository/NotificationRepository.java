package com.fullstack.notifications.repository;

import com.fullstack.notifications.model.Notification;
import org.springframework.data.repository.CrudRepository;

public interface NotificationRepository extends CrudRepository<Notification, String> {
}
