package com.fullstack.shipments.dto;

import com.fullstack.shipments.model.Shipment;
import com.fullstack.shipments.model.ShipmentStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Builder
@Schema(description = "Envio retornado por Shipments sin exponer entidad JPA")
public class ShipmentResponseDTO {

    @Schema(description = "ID de envio", example = "f1bd0d58-c47f-4917-b03f-0d8d40d9bc12")
    private UUID id;
    @Schema(description = "ID de orden", example = "6be24555-59a4-4681-a423-2e7120ed5eff")
    private UUID orderId;
    @Schema(description = "ID de usuario", example = "60246ea1-1104-4e89-a224-a46c93cc7f25")
    private UUID userId;
    @Schema(description = "Estado del envio", example = "CREATED")
    private ShipmentStatus status;
    @Schema(description = "Transportista asignado", example = "SmartShip")
    private String carrier;
    @Schema(description = "Codigo de seguimiento", example = "SLX-20260616-ABC")
    private String trackingCode;
    @Schema(description = "Direccion de despacho")
    private AddressDTO address;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static ShipmentResponseDTO fromEntity(Shipment shipment) {
        return ShipmentResponseDTO.builder()
                .id(shipment.getId())
                .orderId(shipment.getOrderId())
                .userId(shipment.getUserId())
                .status(shipment.getStatus())
                .carrier(shipment.getCarrier())
                .trackingCode(shipment.getTrackingCode())
                .address(AddressDTO.builder()
                        .region(shipment.getAddressRegion())
                        .comuna(shipment.getAddressComuna())
                        .calle(shipment.getAddressCalle())
                        .numero(shipment.getAddressNumero())
                        .detalle(shipment.getAddressDetalle())
                        .build())
                .createdAt(shipment.getCreatedAt())
                .updatedAt(shipment.getUpdatedAt())
                .build();
    }

    @Getter
    @Builder
    @Schema(description = "Direccion incluida dentro de ShipmentResponseDTO")
    public static class AddressDTO {
        @Schema(description = "Region", example = "Metropolitana de Santiago")
        private String region;
        @Schema(description = "Comuna", example = "Providencia")
        private String comuna;
        @Schema(description = "Calle", example = "Los Leones")
        private String calle;
        @Schema(description = "Numero", example = "123")
        private String numero;
        @Schema(description = "Detalle", example = "Depto 404")
        private String detalle;
    }
}
