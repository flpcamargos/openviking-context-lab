package com.orderservice.approval;

import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice(basePackageClasses = ApprovalExceptionHandler.class)
class ApprovalExceptionHandler {

    @ExceptionHandler
    ProblemDetail handle(ApprovalException e) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(e.getCode().getStatus(), e.getMessage());
        problem.setProperty("code", e.getCode().name());
        return problem;
    }
}
