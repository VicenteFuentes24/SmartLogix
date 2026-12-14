package com.fullstack.shipments.service;

import com.fullstack.shipments.client.OrderClient;
import com.fullstack.shipments.dto.ShipmentRequestDTO;
import com.fullstack.shipments.model.Shipment;
import com.fullstack.shipments.model.ShipmentStatus;
import com.fullstack.shipments.producer.ShipmentDeliveredEventProducer;
import com.fullstack.shipments.repository.ShipmentRepository;
import com.fullstack.shipments.service.Impl.ShipmentServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ShipmentServiceImplTest {

    @Mock
    private ShipmentRepository shipmentRepository;

    @Mock
    private OrderClient orderClient;

    @Mock
    private ShipmentDeliveredEventProducer shipmentDeliveredEventProducer;

    @InjectMocks
    private ShipmentServiceImpl shipmentService;

    @Test
    void createShipment_whenOrderHasNoShipment_savesCreatedShipmentAndPublishesEvent() {
        ShipmentRequestDTO request = shipmentRequest();
        when(shipmentRepository.findByOrderId(request.getOrderId())).thenReturn(Optional.empty());
        when(shipmentRepository.save(any(Shipment.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Shipment result = shipmentService.createShipment(request);

        assertEquals(ShipmentStatus.CREATED, result.getStatus());
        assertEquals("Metropolitana de Santiago", result.getAddressRegion());
        verify(shipmentRepository).save(any(Shipment.class));
        verify(shipmentDeliveredEventProducer).publishCreated(result);
    }

    @Test
    void createShipment_whenOrderAlreadyHasShipment_throwsConflict() {
        ShipmentRequestDTO request = shipmentRequest();
        when(shipmentRepository.findByOrderId(request.getOrderId())).thenReturn(Optional.of(shipment(request.getOrderId())));

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> shipmentService.createShipment(request)
        );

        assertEquals(409, exception.getStatusCode().value());
    }

    @Test
    void getShipmentById_whenMissing_throwsNotFound() {
        UUID shipmentId = UUID.randomUUID();
        when(shipmentRepository.findById(shipmentId)).thenReturn(Optional.empty());

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> shipmentService.getShipmentById(shipmentId)
        );

        assertEquals(404, exception.getStatusCode().value());
    }

    @Test
    void updateShipmentStatus_whenDelivered_publishesEventAndNotifiesOrders() {
        UUID shipmentId = UUID.randomUUID();
        Shipment shipment = shipment(UUID.randomUUID());
        shipment.setId(shipmentId);
        when(shipmentRepository.findById(shipmentId)).thenReturn(Optional.of(shipment));
        when(shipmentRepository.save(any(Shipment.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Shipment result = shipmentService.updateShipmentStatus(shipmentId, ShipmentStatus.DELIVERED);

        assertEquals(ShipmentStatus.DELIVERED, result.getStatus());
        verify(shipmentDeliveredEventProducer).publishDelivered(result);
        verify(orderClient).notifyOrderDelivered(result.getOrderId(), result.getId());
    }

    @Test
    void updateShipmentStatus_whenOrdersRestFails_keepsDeliveredStatus() {
        UUID shipmentId = UUID.randomUUID();
        Shipment shipment = shipment(UUID.randomUUID());
        shipment.setId(shipmentId);
        when(shipmentRepository.findById(shipmentId)).thenReturn(Optional.of(shipment));
        when(shipmentRepository.save(any(Shipment.class))).thenAnswer(invocation -> invocation.getArgument(0));
        doThrow(new RuntimeException("orders caido")).when(orderClient).notifyOrderDelivered(any(), any());

        Shipment result = shipmentService.updateShipmentStatus(shipmentId, ShipmentStatus.DELIVERED);

        assertEquals(ShipmentStatus.DELIVERED, result.getStatus());
        verify(shipmentDeliveredEventProducer).publishDelivered(result);
    }

    @Test
    void getShipmentsByUserId_returnsRepositoryResult() {
        UUID userId = UUID.randomUUID();
        when(shipmentRepository.findByUserId(userId)).thenReturn(List.of(Shipment.builder().userId(userId).build()));

        List<Shipment> result = shipmentService.getShipmentsByUserId(userId);

        assertEquals(1, result.size());
        assertEquals(userId, result.get(0).getUserId());
    }

    private ShipmentRequestDTO shipmentRequest() {
        ShipmentRequestDTO request = new ShipmentRequestDTO();
        request.setOrderId(UUID.randomUUID());
        request.setUserId(UUID.randomUUID());
        request.setAddressRegion("Metropolitana de Santiago");
        request.setAddressComuna("Providencia");
        request.setAddressCalle("Av. Los Leones");
        request.setAddressNumero("123");
        request.setAddressDetalle("Depto 45");
        return request;
    }

    private Shipment shipment(UUID orderId) {
        return Shipment.builder()
                .id(UUID.randomUUID())
                .orderId(orderId)
                .userId(UUID.randomUUID())
                .addressRegion("Metropolitana de Santiago")
                .addressComuna("Providencia")
                .addressCalle("Av. Los Leones")
                .addressNumero("123")
                .addressDetalle("Depto 45")
                .status(ShipmentStatus.CREATED)
                .build();
    }
}
