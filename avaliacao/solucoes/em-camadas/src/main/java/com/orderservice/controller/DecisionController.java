package com.orderservice.controller;

import com.orderservice.dto.ServiceOrderDetailsDTO;
import com.orderservice.exception.DecisionException;
import com.orderservice.exception.StandardError;
import com.orderservice.service.DecisionService;
import jakarta.servlet.http.HttpServletRequest;
import java.time.LocalDateTime;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class DecisionController {

    @Autowired
    private DecisionService service;

    @GetMapping("/v1/service-orders/{id}")
    public ServiceOrderDetailsDTO find(@PathVariable Long id) {
        return service.find(id);
    }

    @PostMapping("/v1/service-orders/{id}/approval")
    public ServiceOrderDetailsDTO approve(@PathVariable Long id) {
        return service.approve(id);
    }

    @PostMapping("/v1/service-orders/{id}/rejection")
    public ServiceOrderDetailsDTO reject(@PathVariable Long id) {
        return service.reject(id);
    }

    @ExceptionHandler
    public ResponseEntity<StandardError> handle(DecisionException e, HttpServletRequest request) {
        return ResponseEntity.status(e.getStatus()).body(new StandardError(LocalDateTime.now(), e.getStatus(),
                e.getMessage(), e.getMessage(), request.getRequestURI()));
    }
}
