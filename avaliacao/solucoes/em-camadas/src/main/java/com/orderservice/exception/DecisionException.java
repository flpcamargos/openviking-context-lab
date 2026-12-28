package com.orderservice.exception;

import lombok.Getter;

@Getter
public class DecisionException extends RuntimeException {
    private final int status;

    public DecisionException(int status, String message) {
        super(message);
        this.status = status;
    }
}
