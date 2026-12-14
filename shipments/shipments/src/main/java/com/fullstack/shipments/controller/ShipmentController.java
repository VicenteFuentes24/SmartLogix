package com.fullstack.shipments.controller;

import com.fullstack.shipments.dto.ShipmentRequestDTO;
import com.fullstack.shipments.dto.ShipmentResponseDTO;
import com.fullstack.shipments.model.Shipment;
import com.fullstack.shipments.model.ShipmentStatus;
import com.fullstack.shipments.service.ShipmentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/shipments")
@RequiredArgsConstructor
@Tag(name = "Shipments", description = "Creacion, consulta y actualizacion de envios")
public class ShipmentController {

    private final ShipmentService shipmentService;

    @PostMapping
    @Operation(summary = "Crear envio", description = "Crea un envio desde ShipmentRequestDTO y responde ShipmentResponseDTO.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Envio creado"),
            @ApiResponse(responseCode = "400", description = "Request invalido"),
            @ApiResponse(responseCode = "409", description = "La orden ya tiene envio")
    })
    public ResponseEntity<ShipmentResponseDTO> createShipment(
            @Valid @RequestBody ShipmentRequestDTO request
    ) {
        Shipment shipment = shipmentService.createShipment(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ShipmentResponseDTO.fromEntity(shipment));
    }

    @GetMapping
    @Operation(summary = "Listar envios", description = "Retorna todos los envios como lista de ShipmentResponseDTO.")
    @ApiResponse(responseCode = "200", description = "Envios encontrados")
    public ResponseEntity<List<ShipmentResponseDTO>> getAllShipments() {
        return ResponseEntity.ok(
                shipmentService.getAllShipments()
                        .stream()
                        .map(ShipmentResponseDTO::fromEntity)
                        .collect(Collectors.toList())
        );
    }

    @GetMapping("/{shipmentId}")
    @Operation(summary = "Buscar envio por ID", description = "Retorna un envio como ShipmentResponseDTO.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Envio encontrado"),
            @ApiResponse(responseCode = "404", description = "Envio no encontrado")
    })
    public ResponseEntity<ShipmentResponseDTO> getShipmentById(
            @PathVariable UUID shipmentId
    ) {
        Shipment shipment = shipmentService.getShipmentById(shipmentId);
        return ResponseEntity.ok(ShipmentResponseDTO.fromEntity(shipment));
    }

    @GetMapping("/order/{orderId}")
    @Operation(summary = "Buscar envio por orden", description = "Retorna el envio asociado a una orden.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Envio encontrado"),
            @ApiResponse(responseCode = "404", description = "Envio no encontrado")
    })
    public ResponseEntity<ShipmentResponseDTO> getShipmentByOrderId(
            @PathVariable UUID orderId
    ) {
        Shipment shipment = shipmentService.getShipmentByOrderId(orderId);
        return ResponseEntity.ok(ShipmentResponseDTO.fromEntity(shipment));
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Listar envios por usuario", description = "Retorna envios asociados a un usuario.")
    @ApiResponse(responseCode = "200", description = "Envios del usuario")
    public ResponseEntity<List<ShipmentResponseDTO>> getShipmentsByUserId(
            @PathVariable UUID userId
    ) {
        return ResponseEntity.ok(
                shipmentService.getShipmentsByUserId(userId)
                        .stream()
                        .map(ShipmentResponseDTO::fromEntity)
                        .collect(Collectors.toList())
        );
    }

    @PatchMapping("/{shipmentId}/status")
    @Operation(summary = "Actualizar estado del envio", description = "Cambia el estado del envio y notifica a Orders cuando queda DELIVERED.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Estado actualizado"),
            @ApiResponse(responseCode = "404", description = "Envio no encontrado")
    })
    public ResponseEntity<ShipmentResponseDTO> updateShipmentStatus(
            @PathVariable UUID shipmentId,
            @RequestParam ShipmentStatus status
    ) {
        Shipment shipment = shipmentService.updateShipmentStatus(shipmentId, status);
        return ResponseEntity.ok(ShipmentResponseDTO.fromEntity(shipment));
    }
}