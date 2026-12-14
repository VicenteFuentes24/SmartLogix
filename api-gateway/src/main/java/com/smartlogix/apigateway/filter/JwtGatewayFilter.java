package com.smartlogix.apigateway.filter;

import com.smartlogix.apigateway.security.JwtService;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.nio.charset.StandardCharsets;

@Component
public class JwtGatewayFilter implements GlobalFilter, Ordered {

    private final JwtService jwtService;

    public JwtGatewayFilter(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest request = exchange.getRequest();
        String path = request.getURI().getPath();

        if (isPublicRequest(request)) {
            return chain.filter(exchange);
        }

        String authHeader = request.getHeaders().getFirst(HttpHeaders.AUTHORIZATION);

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return writeError(exchange, HttpStatus.UNAUTHORIZED, "Token requerido");
        }

        String token = authHeader.substring(7);

        if (!jwtService.isTokenValid(token)) {
            return writeError(exchange, HttpStatus.UNAUTHORIZED, "Token invalido o expirado");
        }

        String role = jwtService.extractRole(token);

        if (isBlockedExternalPath(path)) {
            return writeError(exchange, HttpStatus.FORBIDDEN, "Ruta interna no disponible desde el Gateway");
        }

        if (isAdminOnlyRequest(request) && !"ADMIN".equalsIgnoreCase(role)) {
            return writeError(exchange, HttpStatus.FORBIDDEN, "Requiere rol ADMIN");
        }

        ServerHttpRequest mutatedRequest = request.mutate()
                .headers(headers -> {
                    headers.remove("X-User-Id");
                    headers.remove("X-Role");
                    headers.remove("X-User-Email");
                    headers.remove("X-Original-Role");
                })
                .header("X-User-Id", jwtService.extractUserId(token).toString())
                .header("X-User-Email", jwtService.extractEmail(token))
                .header("X-Original-Role", role)
                .header("X-Role", mapRoleForCurrentOrderService(role))
                .build();

        return chain.filter(exchange.mutate().request(mutatedRequest).build());
    }

    private boolean isPublicRequest(ServerHttpRequest request) {
        HttpMethod method = request.getMethod();
        String path = request.getURI().getPath();

        if (HttpMethod.OPTIONS.equals(method)) {
            return true;
        }

        if (HttpMethod.GET.equals(method) && path.equals("/actuator/health")) {
            return true;
        }

        if (HttpMethod.POST.equals(method)
                && (path.equals("/api/users/register")
                || path.equals("/api/users/login"))) {
            return true;
        }

        if (HttpMethod.GET.equals(method)
                && (path.equals("/api/inventory/products") || path.equals("/api/inventory/categories") || path.matches("^/api/inventory/products/[0-9a-fA-F-]{36}$") || path.matches("^/api/inventory/categories/[0-9a-fA-F-]{36}$"))) {
            return true;
        }

        return false;
    }

    private boolean isBlockedExternalPath(String path) {
        return path.startsWith("/api/orders/events")
                || path.startsWith("/api/orders/observer")
                || path.startsWith("/api/shipments/events")
                || path.startsWith("/api/shipments/observer")
                || path.startsWith("/api/payments/events")
                || path.startsWith("/api/payments/observer")
                || path.equals("/api/notifications/low-stock");
    }

    private boolean isAdminOnlyRequest(ServerHttpRequest request) {
        HttpMethod method = request.getMethod();
        String path = request.getURI().getPath();

        if (path.equals("/api/notifications/admin/all")) {
            return true;
        }

        if (path.startsWith("/api/payments")) {
            return true;
        }

        if (path.equals("/api/users") && HttpMethod.GET.equals(method)) {
            return true;
        }

        if (path.matches("^/api/users/[0-9a-fA-F-]{36}$") && HttpMethod.GET.equals(method)) {
            return true;
        }

        if (path.matches("^/api/users/[0-9a-fA-F-]{36}/active$") && HttpMethod.PATCH.equals(method)) {
            return true;
        }

        if (path.equals("/api/users/register-admin") && HttpMethod.POST.equals(method)) {
            return true;
        }

        if (path.equals("/api/inventory/products/low-stock")) {
            return true;
        }

        if (path.startsWith("/api/inventory/products") && !HttpMethod.GET.equals(method)) {
            return true;
        }

        if (path.startsWith("/api/inventory/categories") && !HttpMethod.GET.equals(method)) {
            return true;
        }

        if (path.matches("^/api/orders/[0-9a-fA-F-]{36}/status$")) {
            return true;
        }

        if (path.equals("/api/shipments") && (HttpMethod.GET.equals(method) || HttpMethod.POST.equals(method))) {
            return true;
        }

        if (path.matches("^/api/shipments/[0-9a-fA-F-]{36}/status$")) {
            return true;
        }

        return false;
    }

    private String mapRoleForCurrentOrderService(String role) {
        if ("CLIENT".equalsIgnoreCase(role)) {
            return "USER";
        }
        return role;
    }

    private Mono<Void> writeError(ServerWebExchange exchange, HttpStatus status, String message) {
        ServerHttpRequest request = exchange.getRequest();
        ServerHttpResponse response = exchange.getResponse();
        String origin = request.getHeaders().getOrigin();

        if (origin != null && isAllowedBrowserOrigin(origin)) {
            response.getHeaders().setAccessControlAllowOrigin(origin);
            response.getHeaders().setAccessControlAllowCredentials(true);
            response.getHeaders().add(HttpHeaders.VARY, HttpHeaders.ORIGIN);
        }

        response.setStatusCode(status);
        response.getHeaders().setContentType(MediaType.APPLICATION_JSON);
        String body = "{\"message\":\"" + message + "\"}";
        byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
        return response.writeWith(Mono.just(response.bufferFactory().wrap(bytes)));
    }

    private boolean isAllowedBrowserOrigin(String origin) {
        return origin.startsWith("http://localhost:") || origin.startsWith("http://127.0.0.1:");
    }

    @Override
    public int getOrder() {
        return -1;
    }
}



