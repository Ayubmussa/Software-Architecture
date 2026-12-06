package com.example.order_service.config;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.ApplicationContext;

import static org.junit.jupiter.api.Assertions.assertEquals;

// With RabbitMQ switched on (the "rabbit" profile sets spring.rabbitmq.host and drops the exclude),
// the publisher must exist, otherwise orders are saved but never announced.
@SpringBootTest(properties = {"spring.autoconfigure.exclude=", "spring.rabbitmq.host=localhost"})
class OrderEventPublisherWiringTest {

    @Autowired
    private ApplicationContext context;

    @Test
    void publisher_exists_when_rabbit_is_enabled() {
        assertEquals(1, context.getBeansOfType(OrderEventPublisher.class).size());
    }
}
