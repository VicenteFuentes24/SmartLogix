package com.smartlogix.apigateway.filter;

import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.util.Arrays;
import java.util.List;

@Component
public class CorsResponseHeaderDedupeFilter implements GlobalFilter, Ordered {

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        exchange.getResponse().beforeCommit(() -> {
            keepFirst(exchange.getResponse().getHeaders(), HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN);
            keepFirst(exchange.getResponse().getHeaders(), HttpHeaders.ACCESS_CONTROL_ALLOW_CREDENTIALS);
            return Mono.empty();
        });

        return chain.filter(exchange);
    }

    private void keepFirst(HttpHeaders headers, String headerName) {
        List<String> values = headers.get(headerName);

        if (values == null || values.isEmpty()) {
            return;
        }

        values.stream()
                .flatMap(value -> Arrays.stream(value.split(",")))
                .map(String::trim)
                .filter(value -> !value.isBlank())
                .findFirst()
                .ifPresent(value -> headers.set(headerName, value));
    }

    @Override
    public int getOrder() {
        return Ordered.HIGHEST_PRECEDENCE;
    }
}
