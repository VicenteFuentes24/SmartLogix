package com.smartlogix.apigateway.config;

import com.smartlogix.apigateway.security.JwtService;
import org.junit.jupiter.api.Test;
import org.springframework.cloud.gateway.filter.ratelimit.KeyResolver;
import org.springframework.http.HttpHeaders;
import org.springframework.mock.http.server.reactive.MockServerHttpRequest;
import org.springframework.mock.web.server.MockServerWebExchange;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class RateLimiterConfigTest {

    @Test
    void ipKeyResolver_whenForwardedForExists_usesFirstForwardedIp() {
        // Arrange
        RateLimiterConfig config = new RateLimiterConfig();
        KeyResolver resolver = config.ipKeyResolver();
        MockServerWebExchange exchange = MockServerWebExchange.from(MockServerHttpRequest.get("/api/orders")
                .header("X-Forwarded-For", "10.0.0.10, 10.0.0.20")
                .build());

        // Act
        String key = resolver.resolve(exchange).block();

        // Assert
        assertEquals("ip:10.0.0.10", key);
    }

    @Test
    void userOrIpKeyResolver_whenTokenIsValid_usesUserId() {
        // Arrange
        JwtService jwtService = mock(JwtService.class);
        RateLimiterConfig config = new RateLimiterConfig();
        UUID userId = UUID.randomUUID();
        when(jwtService.isTokenValid("valid-token")).thenReturn(true);
        when(jwtService.extractUserId("valid-token")).thenReturn(userId);
        KeyResolver resolver = config.userOrIpKeyResolver(jwtService);
        MockServerWebExchange exchange = MockServerWebExchange.from(MockServerHttpRequest.get("/api/orders")
                .header(HttpHeaders.AUTHORIZATION, "Bearer valid-token")
                .build());

        // Act
        String key = resolver.resolve(exchange).block();

        // Assert
        assertEquals("user:" + userId, key);
    }

    @Test
    void userOrIpKeyResolver_whenTokenIsInvalid_fallsBackToIp() {
        // Arrange
        JwtService jwtService = mock(JwtService.class);
        RateLimiterConfig config = new RateLimiterConfig();
        when(jwtService.isTokenValid("invalid-token")).thenReturn(false);
        KeyResolver resolver = config.userOrIpKeyResolver(jwtService);
        MockServerWebExchange exchange = MockServerWebExchange.from(MockServerHttpRequest.get("/api/orders")
                .header(HttpHeaders.AUTHORIZATION, "Bearer invalid-token")
                .header("X-Forwarded-For", "172.16.0.5")
                .build());

        // Act
        String key = resolver.resolve(exchange).block();

        // Assert
        assertEquals("ip:172.16.0.5", key);
    }
}
