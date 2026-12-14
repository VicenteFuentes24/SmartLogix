package com.fullstack.notifications.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.Map;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Evento interno consumido por Notifications desde RabbitMQ")
public class NotificationEventDTO {

    @Schema(description = "Tipo de evento recibido", example = "low.stock.detected")
    private String eventType;

    @Schema(description = "Servicio que genero el evento", example = "inventory")
    private String sourceService;

    @Schema(description = "ID del usuario destinatario, si aplica", example = "3bc3098b-c839-4f19-b4f0-93991f9c1c24")
    private String targetUserId;

    @Schema(description = "Rol destinatario de la notificacion", example = "ADMIN")
    private String targetRole;

    @Schema(description = "Titulo visible de la notificacion", example = "Stock bajo detectado")
    private String title;

    @Schema(description = "Mensaje visible de la notificacion", example = "El producto Notebook Lenovo quedo bajo el stock minimo.")
    private String message;

    @Schema(description = "ID de la entidad relacionada al evento", example = "8f650397-0283-4a2c-9cf1-b9bfe693f0e7")
    private String entityId;

    @Schema(description = "Metadatos adicionales del evento")
    private Map<String, String> metadata;

    @Schema(description = "Fecha y hora en que ocurrio el evento", example = "2026-07-06T10:30:00")
    private LocalDateTime occurredAt;
}