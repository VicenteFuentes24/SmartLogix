package com.fullstack.payments.controller;

import com.fullstack.payments.model.Payment;
import com.fullstack.payments.model.PaymentStatus;
import com.fullstack.payments.service.PaymentService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import static org.hamcrest.Matchers.hasSize;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class PaymentControllerTest {

    private PaymentService paymentService;
    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        paymentService = mock(PaymentService.class);
        mockMvc = MockMvcBuilders.standaloneSetup(new PaymentController(paymentService)).build();
    }

    @Test
    void processPayment_returnsPaymentResponseDto() throws Exception {
        // Arrange
        UUID orderId = UUID.randomUUID();
        Payment payment = payment(orderId, PaymentStatus.APPROVED);
        when(paymentService.processPayment(any())).thenReturn(payment);
        String json = """
                {
                  "orderId": "%s",
                  "userId": "%s",
                  "productId": "%s",
                  "quantity": 2,
                  "total": 19990,
                  "approved": true
                }
                """.formatted(orderId, UUID.randomUUID(), UUID.randomUUID());

        // Act
        var result = mockMvc.perform(post("/api/payments/process")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json));

        // Assert
        result.andExpect(status().isCreated())
                .andExpect(jsonPath("$.orderId").value(orderId.toString()))
                .andExpect(jsonPath("$.status").value("APPROVED"));
    }

    @Test
    void getAllPayments_returnsDtoList() throws Exception {
        // Arrange
        UUID orderId = UUID.randomUUID();
        when(paymentService.getAllPayments()).thenReturn(List.of(payment(orderId, PaymentStatus.REJECTED)));

        // Act
        var result = mockMvc.perform(get("/api/payments"));

        // Assert
        result.andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].status").value("REJECTED"));
    }

    @Test
    void markRefundPending_returnsUpdatedStatus() throws Exception {
        // Arrange
        UUID paymentId = UUID.randomUUID();
        Payment payment = payment(UUID.randomUUID(), PaymentStatus.REFUND_PENDING);
        payment.setId(paymentId);
        when(paymentService.markRefundPending(paymentId)).thenReturn(payment);

        // Act
        var result = mockMvc.perform(patch("/api/payments/{paymentId}/refund-pending", paymentId));

        // Assert
        result.andExpect(status().isOk())
                .andExpect(jsonPath("$.paymentId").value(paymentId.toString()))
                .andExpect(jsonPath("$.status").value("REFUND_PENDING"));
    }

    private Payment payment(UUID orderId, PaymentStatus status) {
        return Payment.builder()
                .id(UUID.randomUUID())
                .orderId(orderId)
                .userId(UUID.randomUUID())
                .productId(UUID.randomUUID())
                .quantity(2)
                .total(new BigDecimal("19990.00"))
                .status(status)
                .build();
    }
}
