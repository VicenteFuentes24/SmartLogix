package com.smartlogix.apigateway.filter;

import org.junit.jupiter.api.Test;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.http.HttpHeaders;
import org.springframework.mock.http.server.reactive.MockServerHttpRequest;
import org.springframework.mock.web.server.MockServerWebExchange;
import reactor.core.publisher.Mono;

import static org.junit.jupiter.api.Assertions.assertEquals;

class CorsResponseHeaderDedupeFilterTest {

    @Test
    void filter_whenCorsHeadersAreDuplicated_keepsFirstCleanValueBeforeCommit() {
        // Arrange
        CorsResponseHeaderDedupeFilter filter = new CorsResponseHeaderDedupeFilter();
        MockServerWebExchange exchange = MockServerWebExchange.from(MockServerHttpRequest.get("/api/orders").build());
        GatewayFilterChain chain = routedExchange -> {
            routedExchange.getResponse().getHeaders().add(
                    HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN,
                    "http://localhost:5173, http://localhost:5173"
            );
            routedExchange.getResponse().getHeaders().add(
                    HttpHeaders.ACCESS_CONTROL_ALLOW_CREDENTIALS,
                    "true, true"
            );
            return routedExchange.getResponse().setComplete();
        };

        // Act
        filter.filter(exchange, chain).block();

        // Assert
        assertEquals("http://localhost:5173", exchange.getResponse().getHeaders()
                .getFirst(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN));
        assertEquals("true", exchange.getResponse().getHeaders()
                .getFirst(HttpHeaders.ACCESS_CONTROL_ALLOW_CREDENTIALS));
    }

    @Test
    void getOrder_returnsHighestPrecedence() {
        // Arrange
        CorsResponseHeaderDedupeFilter filter = new CorsResponseHeaderDedupeFilter();

        // Act
        int order = filter.getOrder();

        // Assert
        assertEquals(Integer.MIN_VALUE, order);
    }
}
