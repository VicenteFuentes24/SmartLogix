package com.fullstack.notifications.config;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.TopicExchange;
import org.springframework.amqp.rabbit.annotation.EnableRabbit;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@EnableRabbit
public class RabbitMqConfig {

    @Value("${smartlogix.rabbitmq.exchange}")
    private String exchangeName;

    @Value("${smartlogix.rabbitmq.notifications.queue}")
    private String notificationsQueue;

    @Value("${smartlogix.rabbitmq.low-stock.queue}")
    private String lowStockQueue;

    @Value("${smartlogix.rabbitmq.low-stock.routing-key}")
    private String lowStockRoutingKey;

    @Bean
    public TopicExchange smartLogixExchange() {
        return new TopicExchange(exchangeName, true, false);
    }

    @Bean
    public Queue notificationsQueue() {
        return new Queue(notificationsQueue, true);
    }

    @Bean
    public Queue lowStockQueue() {
        return new Queue(lowStockQueue, true);
    }

    @Bean
    public Binding notificationsLowStockBinding(TopicExchange smartLogixExchange) {
        return BindingBuilder.bind(notificationsQueue()).to(smartLogixExchange).with(lowStockRoutingKey);
    }

    @Bean
    public Binding notificationsOrdersBinding(TopicExchange smartLogixExchange) {
        return BindingBuilder.bind(notificationsQueue()).to(smartLogixExchange).with("order.*");
    }

    @Bean
    public Binding notificationsPaymentsBinding(TopicExchange smartLogixExchange) {
        return BindingBuilder.bind(notificationsQueue()).to(smartLogixExchange).with("payment.*");
    }

    @Bean
    public Binding notificationsShipmentsBinding(TopicExchange smartLogixExchange) {
        return BindingBuilder.bind(notificationsQueue()).to(smartLogixExchange).with("shipment.*");
    }

    @Bean
    public Binding lowStockCompatibilityBinding(TopicExchange smartLogixExchange) {
        return BindingBuilder.bind(lowStockQueue()).to(smartLogixExchange).with(lowStockRoutingKey);
    }

    @Bean
    public MessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }
}
