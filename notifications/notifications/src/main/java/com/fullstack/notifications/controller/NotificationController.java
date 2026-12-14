package com.fullstack.notifications.controller;

import com.fullstack.notifications.dto.LowStockNotificationRequest;
import com.fullstack.notifications.dto.NotificationResponseDTO;
import com.fullstack.notifications.model.Notification;
import com.fullstack.notifications.service.NotificationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/notifications")
@Tag(name = "Notifications", description = "Notificaciones de usuario y administrativas persistidas en Redis")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @PostMapping("/low-stock")
    @Operation(
            summary = "Crear notificacion de stock bajo",
            description = "Endpoint administrativo o interno para registrar una alerta de stock bajo."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Notificacion creada"),
            @ApiResponse(responseCode = "400", description = "Request invalido"),
            @ApiResponse(responseCode = "403", description = "Requiere permisos administrativos")
    })
    public ResponseEntity<NotificationResponseDTO> createLowStockNotification(
            @Valid @RequestBody LowStockNotificationRequest request
    ) {
        Notification notification = notificationService.createLowStockNotification(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(NotificationResponseDTO.fromEntity(notification));
    }

    @GetMapping
    @Operation(
            summary = "Listar notificaciones visibles",
            description = "Retorna las notificaciones visibles para el usuario autenticado segun X-User-Id y rol recibido desde el API Gateway."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Notificaciones encontradas"),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado")
    })
    public ResponseEntity<List<NotificationResponseDTO>> listVisibleNotifications(
            @Parameter(description = "ID del usuario autenticado inyectado por el API Gateway")
            @RequestHeader("X-User-Id") String userId,
            @Parameter(description = "Rol del usuario inyectado por el API Gateway")
            @RequestHeader(value = "X-Role", required = false) String role,
            @Parameter(description = "Rol original del usuario, si fue preservado por el API Gateway")
            @RequestHeader(value = "X-Original-Role", required = false) String originalRole
    ) {
        return ResponseEntity.ok(
                notificationService.listVisibleForUser(userId, resolveRole(role, originalRole))
                        .stream()
                        .map(NotificationResponseDTO::fromEntity)
                        .collect(Collectors.toList())
        );
    }

    @GetMapping("/unread")
    @Operation(
            summary = "Listar notificaciones no leidas",
            description = "Retorna solo las notificaciones no leidas visibles para el usuario autenticado."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Notificaciones no leidas encontradas"),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado")
    })
    public ResponseEntity<List<NotificationResponseDTO>> listUnreadNotifications(
            @Parameter(description = "ID del usuario autenticado inyectado por el API Gateway")
            @RequestHeader("X-User-Id") String userId,
            @Parameter(description = "Rol del usuario inyectado por el API Gateway")
            @RequestHeader(value = "X-Role", required = false) String role,
            @Parameter(description = "Rol original del usuario, si fue preservado por el API Gateway")
            @RequestHeader(value = "X-Original-Role", required = false) String originalRole
    ) {
        return ResponseEntity.ok(
                notificationService.listUnreadForUser(userId, resolveRole(role, originalRole))
                        .stream()
                        .map(NotificationResponseDTO::fromEntity)
                        .collect(Collectors.toList())
        );
    }

    @GetMapping("/unread/count")
    @Operation(
            summary = "Contar notificaciones no leidas",
            description = "Retorna la cantidad de notificaciones no leidas visibles para el usuario autenticado."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Cantidad calculada"),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado")
    })
    public ResponseEntity<Map<String, Long>> countUnreadNotifications(
            @Parameter(description = "ID del usuario autenticado inyectado por el API Gateway")
            @RequestHeader("X-User-Id") String userId,
            @Parameter(description = "Rol del usuario inyectado por el API Gateway")
            @RequestHeader(value = "X-Role", required = false) String role,
            @Parameter(description = "Rol original del usuario, si fue preservado por el API Gateway")
            @RequestHeader(value = "X-Original-Role", required = false) String originalRole
    ) {
        long count = notificationService.countUnreadForUser(userId, resolveRole(role, originalRole));
        return ResponseEntity.ok(Map.of("count", count));
    }

    @PatchMapping("/{notificationId}/read")
    @Operation(
            summary = "Marcar notificacion como leida",
            description = "Marca una notificacion como leida si pertenece al usuario o es visible para su rol."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Notificacion marcada como leida"),
            @ApiResponse(responseCode = "403", description = "No tiene permiso sobre la notificacion"),
            @ApiResponse(responseCode = "404", description = "Notificacion no encontrada")
    })
    public ResponseEntity<NotificationResponseDTO> markAsRead(
            @PathVariable String notificationId,
            @Parameter(description = "ID del usuario autenticado inyectado por el API Gateway")
            @RequestHeader("X-User-Id") String userId,
            @Parameter(description = "Rol del usuario inyectado por el API Gateway")
            @RequestHeader(value = "X-Role", required = false) String role,
            @Parameter(description = "Rol original del usuario, si fue preservado por el API Gateway")
            @RequestHeader(value = "X-Original-Role", required = false) String originalRole
    ) {
        Notification notification = notificationService.markAsRead(notificationId, userId, resolveRole(role, originalRole));
        return ResponseEntity.ok(NotificationResponseDTO.fromEntity(notification));
    }

    @PatchMapping("/read-all")
    @Operation(
            summary = "Marcar todas las notificaciones como leidas",
            description = "Marca como leidas todas las notificaciones visibles para el usuario autenticado."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Notificaciones actualizadas"),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado")
    })
    public ResponseEntity<List<NotificationResponseDTO>> markAllAsRead(
            @Parameter(description = "ID del usuario autenticado inyectado por el API Gateway")
            @RequestHeader("X-User-Id") String userId,
            @Parameter(description = "Rol del usuario inyectado por el API Gateway")
            @RequestHeader(value = "X-Role", required = false) String role,
            @Parameter(description = "Rol original del usuario, si fue preservado por el API Gateway")
            @RequestHeader(value = "X-Original-Role", required = false) String originalRole
    ) {
        return ResponseEntity.ok(
                notificationService.markAllAsRead(userId, resolveRole(role, originalRole))
                        .stream()
                        .map(NotificationResponseDTO::fromEntity)
                        .collect(Collectors.toList())
        );
    }

    @GetMapping("/admin/all")
    @Operation(
            summary = "Listar todas las notificaciones",
            description = "Operacion administrativa para listar todas las notificaciones persistidas en Redis."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Notificaciones encontradas"),
            @ApiResponse(responseCode = "403", description = "Requiere rol ADMIN")
    })
    public ResponseEntity<List<NotificationResponseDTO>> listAllForAdmin(
            @Parameter(description = "Rol del usuario inyectado por el API Gateway")
            @RequestHeader(value = "X-Role", required = false) String role,
            @Parameter(description = "Rol original del usuario, si fue preservado por el API Gateway")
            @RequestHeader(value = "X-Original-Role", required = false) String originalRole
    ) {
        if (!"ADMIN".equalsIgnoreCase(resolveRole(role, originalRole))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Requiere rol ADMIN");
        }

        return ResponseEntity.ok(
                notificationService.listAllForAdmin()
                        .stream()
                        .map(NotificationResponseDTO::fromEntity)
                        .collect(Collectors.toList())
        );
    }

    private String resolveRole(String role, String originalRole) {
        return originalRole == null || originalRole.isBlank() ? role : originalRole;
    }
}