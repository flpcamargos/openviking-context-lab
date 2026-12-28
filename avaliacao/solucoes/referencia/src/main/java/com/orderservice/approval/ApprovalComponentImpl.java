package com.orderservice.approval;

import com.orderservice.approval.api.ApprovalComponent;
import com.orderservice.approval.api.ApprovalResponse;
import com.orderservice.model.ServiceOrder;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
class ApprovalComponentImpl implements ApprovalComponent {

    private final ApprovalService service;

    @Override
    public ApprovalResponse find(Long orderId) {
        return toResponse(service.find(orderId));
    }

    @Override
    public ApprovalResponse approve(Long orderId) {
        return toResponse(service.approve(orderId));
    }

    @Override
    public ApprovalResponse reject(Long orderId) {
        return toResponse(service.reject(orderId));
    }

    private static ApprovalResponse toResponse(ServiceOrder order) {
        return new ApprovalResponse(order.getOidServiceOrder(), order.getStatusType(), order.getCustomerName(),
                order.getServiceOrderType(), order.getJobDescription(), order.getOpenDate(), order.getClosingDate(),
                order.getResponsible());
    }
}
