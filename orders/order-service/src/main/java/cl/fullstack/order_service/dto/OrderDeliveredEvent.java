package cl.fullstack.order_service.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@Schema(description = "Evento interno recibido desde Shipments cuando un envio fue entregado")
public class OrderDeliveredEvent {

    @Schema(description = "ID de la orden entregada", example = "3bc3098b-c839-4f19-b4f0-93991f9c1c24")
    private UUID orderId;

    @Schema(description = "ID del envio asociado", example = "8f650397-0283-4a2c-9cf1-b9bfe693f0e7")
    private UUID shipmentId;

    @Schema(description = "Estado enviado por Shipments", example = "DELIVERED")
    private String status;
}