package com.orderservice.approval.api;

import com.orderservice.enumeration.ServiceOrderType;
import com.orderservice.enumeration.StatusType;
import java.time.LocalDateTime;

public record ApprovalResponse(Long id, StatusType status, String customerName, ServiceOrderType serviceOrderType,
                               String jobDescription, LocalDateTime openDate, LocalDateTime closingDate, String responsible) {
}
