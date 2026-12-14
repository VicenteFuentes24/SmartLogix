package com.fullstack.payments.controller;

import com.fullstack.payments.dto.PaymentRequestDTO;
import com.fullstack.payments.dto.PaymentResponseDTO;
import com.fullstack.payments.model.Payment;
import com.fullstack.payments.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
@Tag(name = "Payments", description = "Procesamiento, consulta y compensacion de pagos de SmartLogix")
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/process")
    @Operation(summary = "Procesar pago", description = "Crea un pago asociado a una orden usando PaymentRequestDTO.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Pago registrado y respondido como PaymentResponseDTO"),
            @ApiResponse(responseCode = "400", description = "Request invalido")
    })
    public ResponseEntity<PaymentResponseDTO> processPayment(
            @Valid @RequestBody PaymentRequestDTO request
    ) {
        Payment payment = paymentService.processPayment(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(PaymentResponseDTO.fromEntity(payment));
    }

    @GetMapping
    @Operation(summary = "Listar pagos", description = "Retorna todos los pagos como lista de PaymentResponseDTO.")
    @ApiResponse(responseCode = "200", description = "Pagos encontrados")
    public ResponseEntity<List<PaymentResponseDTO>> getAllPayments() {
        return ResponseEntity.ok(
                paymentService.getAllPayments()
                        .stream()
                        .map(PaymentResponseDTO::fromEntity)
                        .collect(Collectors.toList())
        );
    }

    @GetMapping("/{paymentId}")
    @Operation(summary = "Buscar pago por ID", description = "Retorna el detalle de un pago usando PaymentResponseDTO.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Pago encontrado"),
            @ApiResponse(responseCode = "404", description = "Pago no encontrado")
    })
    public ResponseEntity<PaymentResponseDTO> getPaymentById(
            @PathVariable UUID paymentId
    ) {
        Payment payment = paymentService.getPaymentById(paymentId);
        return ResponseEntity.ok(PaymentResponseDTO.fromEntity(payment));
    }

    @GetMapping("/order/{orderId}")
    @Operation(summary = "Listar pagos por orden", description = "Retorna los pagos asociados a una orden.")
    @ApiResponse(responseCode = "200", description = "Pagos de la orden")
    public ResponseEntity<List<PaymentResponseDTO>> getPaymentsByOrderId(
            @PathVariable UUID orderId
    ) {
        return ResponseEntity.ok(
                paymentService.getPaymentsByOrderId(orderId)
                        .stream()
                        .map(PaymentResponseDTO::fromEntity)
                        .collect(Collectors.toList())
        );
    }

    @PatchMapping("/{paymentId}/refund-pending")
    @Operation(summary = "Marcar reembolso pendiente", description = "Compensacion usada por la saga de ordenes cuando falla el stock despues del pago.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Pago actualizado"),
            @ApiResponse(responseCode = "404", description = "Pago no encontrado")
    })
    public ResponseEntity<PaymentResponseDTO> markRefundPending(
            @PathVariable UUID paymentId
    ) {
        Payment payment = paymentService.markRefundPending(paymentId);
        return ResponseEntity.ok(PaymentResponseDTO.fromEntity(payment));
    }
}