package com.fullstack.shipments.controller;

import com.fullstack.shipments.model.Shipment;
import com.fullstack.shipments.model.ShipmentStatus;
import com.fullstack.shipments.service.ShipmentService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;
import java.util.UUID;

import static org.hamcrest.Matchers.hasSize;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class ShipmentControllerTest {

    private ShipmentService shipmentService;
    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        shipmentService = mock(ShipmentService.class);
        mockMvc = MockMvcBuilders.standaloneSetup(new ShipmentController(shipmentService)).build();
    }

    @Test
    void createShipment_returnsShipmentResponseDto() throws Exception {
        // Arrange
        UUID orderId = UUID.randomUUID();
        Shipment shipment = shipment(orderId, ShipmentStatus.CREATED);
        when(shipmentService.createShipment(any())).thenReturn(shipment);
        String json = """
                {
                  "orderId": "%s",
                  "userId": "%s",
                  "addressRegion": "Metropolitana de Santiago",
                  "addressComuna": "Providencia",
                  "addressCalle": "Av. Los Leones",
                  "addressNumero": "123",
                  "addressDetalle": "Depto 45"
                }
                """.formatted(orderId, UUID.randomUUID());

        // Act
        var result = mockMvc.perform(post("/api/shipments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json));

        // Assert
        result.andExpect(status().isCreated())
                .andExpect(jsonPath("$.orderId").value(orderId.toString()))
                .andExpect(jsonPath("$.status").value("CREATED"))
                .andExpect(jsonPath("$.address.region").value("Metropolitana de Santiago"));
    }

    @Test
    void getAllShipments_returnsDtoList() throws Exception {
        // Arrange
        when(shipmentService.getAllShipments()).thenReturn(List.of(shipment(UUID.randomUUID(), ShipmentStatus.SHIPPED)));

        // Act
        var result = mockMvc.perform(get("/api/shipments"));

        // Assert
        result.andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].status").value("SHIPPED"));
    }

    @Test
    void updateShipmentStatus_returnsUpdatedShipment() throws Exception {
        // Arrange
        UUID shipmentId = UUID.randomUUID();
        Shipment shipment = shipment(UUID.randomUUID(), ShipmentStatus.DELIVERED);
        shipment.setId(shipmentId);
        when(shipmentService.updateShipmentStatus(shipmentId, ShipmentStatus.DELIVERED)).thenReturn(shipment);

        // Act
        var result = mockMvc.perform(patch("/api/shipments/{shipmentId}/status", shipmentId)
                        .param("status", "DELIVERED"));

        // Assert
        result.andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(shipmentId.toString()))
                .andExpect(jsonPath("$.status").value("DELIVERED"));
    }

    private Shipment shipment(UUID orderId, ShipmentStatus status) {
        return Shipment.builder()
                .id(UUID.randomUUID())
                .orderId(orderId)
                .userId(UUID.randomUUID())
                .addressRegion("Metropolitana de Santiago")
                .addressComuna("Providencia")
                .addressCalle("Av. Los Leones")
                .addressNumero("123")
                .addressDetalle("Depto 45")
                .status(status)
                .build();
    }
}
