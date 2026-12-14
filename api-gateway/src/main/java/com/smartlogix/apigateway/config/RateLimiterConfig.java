package com.smartlogix.apigateway.config;

import com.smartlogix.apigateway.security.JwtService;
import org.springframework.cloud.gateway.filter.ratelimit.KeyResolver;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import org.springframework.http.HttpHeaders;
import org.springframework.http.server.reactive.ServerHttpRequest;
import reactor.core.publisher.Mono;

@Configuration
public class RateLimiterConfig {

    @Bean("ipKeyResolver")
    @Primary
    public KeyResolver ipKeyResolver() {
        return exchange -> Mono.just("ip:" + resolveIp(exchange.getRequest()));
    }

    @Bean("userOrIpKeyResolver")
    public KeyResolver userOrIpKeyResolver(JwtService jwtService) {
        return exchange -> {
            String authHeader = exchange.getRequest().getHeaders().getFirst(HttpHeaders.AUTHORIZATION);

            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                String token = authHeader.substring(7);
                try {
                    if (jwtService.isTokenValid(token)) {
                        return Mono.just("user:" + jwtService.extractUserId(token));
                    }
                } catch (Exception ignored) {
                    // Fall back to IP when the token cannot be read.
                }
            }

            return Mono.just("ip:" + resolveIp(exchange.getRequest()));
        };
    }

    private String resolveIp(ServerHttpRequest request) {
        String forwardedFor = request.getHeaders().getFirst("X-Forwarded-For");
        if (forwardedFor != null && !forwardedFor.isBlank()) {
            return forwardedFor.split(",")[0].trim();
        }

        if (request.getRemoteAddress() == null || request.getRemoteAddress().getAddress() == null) {
            return "unknown";
        }

        return request.getRemoteAddress().getAddress().getHostAddress();
    }
}
