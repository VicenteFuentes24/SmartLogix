package com.fullstack.notifications.dto;

import com.fullstack.notifications.model.Notification;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

@Getter
@Builder
@Schema(description = "Notificacion retornada al usuario autenticado")
public class NotificationResponseDTO {

    @Schema(description = "ID de notificacion", example = "a05a5d6d-32b7-42b5-b271-7618657f579a")
    private String id;
    @Schema(description = "Tipo de notificacion", example = "LOW_STOCK")
    private String type;
    @Schema(description = "Titulo", example = "Stock bajo")
    private String title;
    @Schema(description = "Mensaje visible", example = "El producto Notebook Lenovo tiene stock bajo")
    private String message;
    @Schema(description = "Producto relacionado", example = "3bc3098b-c839-4f19-b4f0-93991f9c1c24")
    private UUID productId;
    private String productName;
    private String sku;
    private Integer currentStock;
    private Integer minimumStock;
    private Boolean read;
    private LocalDateTime createdAt;
    private String targetRole;
    private String targetUserId;
    private String sourceService;
    private String entityId;
    private Map<String, String> metadata;

    public static NotificationResponseDTO fromEntity(Notification notification) {
        return NotificationResponseDTO.builder()
                .id(notification.getId())
                .type(notification.getType())
                .title(notification.getTitle())
                .message(notification.getMessage())
                .productId(notification.getProductId())
                .productName(notification.getProductName())
                .sku(notification.getSku())
                .currentStock(notification.getCurrentStock())
                .minimumStock(notification.getMinimumStock())
                .read(notification.getRead())
                .createdAt(notification.getCreatedAt())
                .targetRole(notification.getTargetRole())
                .targetUserId(notification.getTargetUserId())
                .sourceService(notification.getSourceService())
                .entityId(notification.getEntityId())
                .metadata(notification.getMetadata())
                .build();
    }
}
