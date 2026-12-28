package com.orderservice.approval;

import com.orderservice.approval.api.ApprovalComponent;
import com.orderservice.approval.api.ApprovalResponse;
import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/v1/service-orders/{id}")
class ApprovalController {

    private final ApprovalComponent component;

    @GetMapping
    @Operation(summary = "Consultar uma ordem de serviço.")
    ApprovalResponse find(@PathVariable Long id) {
        return component.find(id);
    }

    @PostMapping("/approval")
    @Operation(summary = "Aprovar uma ordem de serviço.")
    ApprovalResponse approve(@PathVariable Long id) {
        return component.approve(id);
    }

    @PostMapping("/rejection")
    @Operation(summary = "Recusar uma ordem de serviço.")
    ApprovalResponse reject(@PathVariable Long id) {
        return component.reject(id);
    }
}
