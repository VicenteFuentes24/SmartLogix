package com.fullstack.inventory.observer;

import com.fullstack.inventory.event.LowStockEvent;
import com.fullstack.inventory.producer.LowStockEventProducer;
import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

class LowStockObserverTest {

    @Test
    void handleLowStock_whenEventIsReceived_publishesEventToNotificationsQueue() {
        // Arrange
        LowStockEventProducer producer = mock(LowStockEventProducer.class);
        LowStockObserver observer = new LowStockObserver(producer);
        LowStockEvent event = new LowStockEvent(
                UUID.randomUUID(),
                "Router Pro",
                "SLX-001",
                2,
                3
        );

        // Act
        observer.handleLowStock(event);

        // Assert
        verify(producer).publish(event);
    }
}
