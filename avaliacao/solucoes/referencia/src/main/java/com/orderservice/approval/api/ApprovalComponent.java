package com.orderservice.approval.api;

public interface ApprovalComponent {

    ApprovalResponse find(Long orderId);

    ApprovalResponse approve(Long orderId);

    ApprovalResponse reject(Long orderId);
}
