package com.smartlogix.apigateway.filter;

import com.smartlogix.apigateway.security.JwtService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.mock.http.server.reactive.MockServerHttpRequest;
import org.springframework.mock.web.server.MockServerWebExchange;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class JwtGatewayFilterTest {

    @Mock
    private JwtService jwtService;

    @Mock
    private GatewayFilterChain chain;

    @Test
    void filter_whenRequestIsPublic_allowsChainWithoutToken() {
        JwtGatewayFilter filter = new JwtGatewayFilter(jwtService);
        MockServerWebExchange exchange = MockServerWebExchange.from(MockServerHttpRequest.post("/api/users/login").build());
        when(chain.filter(exchange)).thenReturn(Mono.empty());

        filter.filter(exchange, chain).block();

        verify(chain).filter(exchange);
        verify(jwtService, never()).isTokenValid(any());
    }

    @Test
    void filter_whenProtectedRequestHasNoToken_returnsUnauthorized() {
        JwtGatewayFilter filter = new JwtGatewayFilter(jwtService);
        MockServerWebExchange exchange = MockServerWebExchange.from(MockServerHttpRequest.get("/api/orders").build());

        filter.filter(exchange, chain).block();

        assertEquals(HttpStatus.UNAUTHORIZED, exchange.getResponse().getStatusCode());
        verify(chain, never()).filter(any(ServerWebExchange.class));
    }

    @Test
    void filter_whenAdminRouteUsesClientRole_returnsForbidden() {
        JwtGatewayFilter filter = new JwtGatewayFilter(jwtService);
        MockServerWebExchange exchange = MockServerWebExchange.from(MockServerHttpRequest.post("/api/inventory/products")
                .header(HttpHeaders.AUTHORIZATION, "Bearer client-token")
                .build());
        when(jwtService.isTokenValid("client-token")).thenReturn(true);
        when(jwtService.extractRole("client-token")).thenReturn("CLIENT");

        filter.filter(exchange, chain).block();

        assertEquals(HttpStatus.FORBIDDEN, exchange.getResponse().getStatusCode());
        verify(chain, never()).filter(any(ServerWebExchange.class));
    }

    @Test
    void filter_whenTokenIsValid_addsUserHeadersAndMapsClientRoleForOrders() {
        JwtGatewayFilter filter = new JwtGatewayFilter(jwtService);
        UUID userId = UUID.randomUUID();
        MockServerWebExchange exchange = MockServerWebExchange.from(MockServerHttpRequest.post("/api/orders")
                .header(HttpHeaders.AUTHORIZATION, "Bearer client-token")
                .header("X-User-Id", "spoofed")
                .header("X-Role", "ADMIN")
                .build());
        when(jwtService.isTokenValid("client-token")).thenReturn(true);
        when(jwtService.extractRole("client-token")).thenReturn("CLIENT");
        when(jwtService.extractUserId("client-token")).thenReturn(userId);
        when(jwtService.extractEmail("client-token")).thenReturn("cliente@smartlogix.cl");
        when(chain.filter(any(ServerWebExchange.class))).thenReturn(Mono.empty());
        ArgumentCaptor<ServerWebExchange> captor = ArgumentCaptor.forClass(ServerWebExchange.class);

        filter.filter(exchange, chain).block();

        verify(chain).filter(captor.capture());
        ServerWebExchange routedExchange = captor.getValue();
        assertEquals(userId.toString(), routedExchange.getRequest().getHeaders().getFirst("X-User-Id"));
        assertEquals("cliente@smartlogix.cl", routedExchange.getRequest().getHeaders().getFirst("X-User-Email"));
        assertEquals("CLIENT", routedExchange.getRequest().getHeaders().getFirst("X-Original-Role"));
        assertEquals("USER", routedExchange.getRequest().getHeaders().getFirst("X-Role"));
    }

    @Test
    void filter_whenClientReadsNotifications_allowsAuthenticatedRequest() {
        JwtGatewayFilter filter = new JwtGatewayFilter(jwtService);
        UUID userId = UUID.randomUUID();
        MockServerWebExchange exchange = MockServerWebExchange.from(MockServerHttpRequest.get("/api/notifications/unread/count")
                .header(HttpHeaders.AUTHORIZATION, "Bearer client-token")
                .build());
        when(jwtService.isTokenValid("client-token")).thenReturn(true);
        when(jwtService.extractRole("client-token")).thenReturn("CLIENT");
        when(jwtService.extractUserId("client-token")).thenReturn(userId);
        when(jwtService.extractEmail("client-token")).thenReturn("cliente@smartlogix.cl");
        when(chain.filter(any(ServerWebExchange.class))).thenReturn(Mono.empty());

        filter.filter(exchange, chain).block();

        verify(chain).filter(any(ServerWebExchange.class));
    }

    @Test
    void filter_whenClientReadsAdminNotifications_returnsForbidden() {
        JwtGatewayFilter filter = new JwtGatewayFilter(jwtService);
        MockServerWebExchange exchange = MockServerWebExchange.from(MockServerHttpRequest.get("/api/notifications/admin/all")
                .header(HttpHeaders.AUTHORIZATION, "Bearer client-token")
                .build());
        when(jwtService.isTokenValid("client-token")).thenReturn(true);
        when(jwtService.extractRole("client-token")).thenReturn("CLIENT");

        filter.filter(exchange, chain).block();

        assertEquals(HttpStatus.FORBIDDEN, exchange.getResponse().getStatusCode());
        verify(chain, never()).filter(any(ServerWebExchange.class));
    }
}
