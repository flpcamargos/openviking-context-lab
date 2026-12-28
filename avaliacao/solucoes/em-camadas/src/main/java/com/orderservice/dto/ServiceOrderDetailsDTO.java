package com.orderservice.dto;

import com.orderservice.enumeration.ServiceOrderType;
import com.orderservice.enumeration.StatusType;
import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class ServiceOrderDetailsDTO {
    private Long id;
    private StatusType status;
    private String customerName;
    private ServiceOrderType serviceOrderType;
    private String jobDescription;
    private LocalDateTime openDate;
    private LocalDateTime closingDate;
    private String responsible;
}
