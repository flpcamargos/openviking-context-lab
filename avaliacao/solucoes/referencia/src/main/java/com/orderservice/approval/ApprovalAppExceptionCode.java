package com.orderservice.approval;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

@Getter
@RequiredArgsConstructor
enum ApprovalAppExceptionCode {
    ORDER_NOT_FOUND(HttpStatus.NOT_FOUND),
    TRANSITION_NOT_ALLOWED(HttpStatus.CONFLICT);

    private final HttpStatus status;
}
