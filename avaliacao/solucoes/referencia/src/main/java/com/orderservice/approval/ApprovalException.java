package com.orderservice.approval;

import lombok.Getter;

@Getter
class ApprovalException extends RuntimeException {

    private final ApprovalAppExceptionCode code;

    ApprovalException(ApprovalAppExceptionCode code, String message) {
        super(message);
        this.code = code;
    }
}
