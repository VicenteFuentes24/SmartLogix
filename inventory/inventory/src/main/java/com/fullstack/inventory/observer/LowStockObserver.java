package com.fullstack.inventory.observer;

import com.fullstack.inventory.event.LowStockEvent;
import com.fullstack.inventory.producer.LowStockEventProducer;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Component
public class LowStockObserver {

    private final LowStockEventProducer lowStockEventProducer;

    public LowStockObserver(LowStockEventProducer lowStockEventProducer) {
        this.lowStockEventProducer = lowStockEventProducer;
    }

    @EventListener
    public void handleLowStock(LowStockEvent event) {
        System.out.println("INVENTORY OBSERVER: Stock bajo detectado");
        System.out.println("Producto: " + event.getProductName());
        System.out.println("SKU: " + event.getSku());
        System.out.println("Stock actual: " + event.getCurrentStock());
        System.out.println("Stock minimo: " + event.getMinimumStock());

        lowStockEventProducer.publish(event);
    }
}
