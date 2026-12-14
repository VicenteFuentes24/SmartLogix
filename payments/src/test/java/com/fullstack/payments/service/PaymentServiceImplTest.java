package com.fullstack.payments.service;

import com.fullstack.payments.dto.PaymentRequestDTO;
import com.fullstack.payments.model.Payment;
import com.fullstack.payments.model.PaymentStatus;
import com.fullstack.payments.producer.PaymentEventProducer;
import com.fullstack.payments.repository.PaymentRepository;
import com.fullstack.payments.service.impl.PaymentServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PaymentServiceImplTest {

    @Mock
    private PaymentRepository paymentRepository;

    @Mock
    private PaymentEventProducer paymentEventProducer;

    @InjectMocks
    private PaymentServiceImpl paymentService;

    @Test
    void processPayment_whenApproved_savesApprovedPaymentAndPublishesEvent() {
        PaymentRequestDTO request = paymentRequest(true);
        when(paymentRepository.save(any(Payment.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Payment result = paymentService.processPayment(request);

        assertEquals(PaymentStatus.APPROVED, result.getStatus());
        assertEquals(request.getOrderId(), result.getOrderId());
        assertEquals(request.getTotal(), result.getTotal());
        verify(paymentRepository).save(any(Payment.class));
        verify(paymentEventProducer).publishPaymentProcessed(result);
    }

    @Test
    void processPayment_whenRejected_savesRejectedPaymentAndPublishesEvent() {
        PaymentRequestDTO request = paymentRequest(false);
        when(paymentRepository.save(any(Payment.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Payment result = paymentService.processPayment(request);

        assertEquals(PaymentStatus.REJECTED, result.getStatus());
        verify(paymentRepository).save(any(Payment.class));
        verify(paymentEventProducer).publishPaymentProcessed(result);
    }

    @Test
    void getPaymentById_whenMissing_throwsNotFound() {
        UUID paymentId = UUID.randomUUID();
        when(paymentRepository.findById(paymentId)).thenReturn(Optional.empty());

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> paymentService.getPaymentById(paymentId)
        );

        assertEquals(404, exception.getStatusCode().value());
    }

    @Test
    void markRefundPending_updatesStatusAndPublishesEvent() {
        UUID paymentId = UUID.randomUUID();
        Payment payment = Payment.builder().id(paymentId).status(PaymentStatus.APPROVED).build();
        when(paymentRepository.findById(paymentId)).thenReturn(Optional.of(payment));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Payment result = paymentService.markRefundPending(paymentId);

        assertEquals(PaymentStatus.REFUND_PENDING, result.getStatus());
        verify(paymentRepository).save(payment);
        verify(paymentEventProducer).publishRefundPending(result);
    }

    @Test
    void getPaymentsByOrderId_returnsRepositoryResult() {
        UUID orderId = UUID.randomUUID();
        when(paymentRepository.findByOrderId(orderId)).thenReturn(List.of(Payment.builder().orderId(orderId).build()));

        List<Payment> result = paymentService.getPaymentsByOrderId(orderId);

        assertEquals(1, result.size());
        assertTrue(result.stream().allMatch(payment -> orderId.equals(payment.getOrderId())));
    }

    private PaymentRequestDTO paymentRequest(boolean approved) {
        PaymentRequestDTO request = new PaymentRequestDTO();
        request.setOrderId(UUID.randomUUID());
        request.setUserId(UUID.randomUUID());
        request.setProductId(UUID.randomUUID());
        request.setQuantity(2);
        request.setTotal(new BigDecimal("19990.00"));
        request.setApproved(approved);
        return request;
    }
}
