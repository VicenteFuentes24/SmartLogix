package com.fullstack.notifications.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.Id;
import org.springframework.data.redis.core.RedisHash;

import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@RedisHash("notifications")
public class Notification implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    private String id;

    private String type;
    private String title;
    private String message;

    private UUID productId;
    private String productName;
    private String sku;
    private Integer currentStock;
    private Integer minimumStock;

    private Boolean read;
    private LocalDateTime createdAt;

    private String targetUserId;
    private String targetRole;
    private String sourceService;
    private String entityId;

    @Builder.Default
    private Map<String, String> metadata = new HashMap<>();
}
