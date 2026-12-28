package com.orderservice.service;

import com.orderservice.dto.ServiceOrderDetailsDTO;
import com.orderservice.enumeration.StatusType;
import com.orderservice.exception.DecisionException;
import com.orderservice.model.ServiceOrder;
import com.orderservice.repository.ServiceOrderRepository;
import io.micrometer.core.instrument.MeterRegistry;
import java.time.LocalDateTime;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class DecisionService {

    private final ServiceOrderRepository repository;
    private final ServiceOrderService service;
    private final MeterRegistry registry;

    public ServiceOrderDetailsDTO find(Long id) {
        return toDto(load(id));
    }

    public ServiceOrderDetailsDTO approve(Long id) {
        ServiceOrder order = load(id);
        return order.getStatusType() == StatusType.READY_RUN ? toDto(order) : change(order, StatusType.READY_RUN);
    }

    public ServiceOrderDetailsDTO reject(Long id) {
        ServiceOrder order = load(id);
        return change(order, StatusType.CLOSED);
    }

    private ServiceOrderDetailsDTO change(ServiceOrder order, StatusType to) {
        if (order.getStatusType() != StatusType.WAITING_APPROVAL) {
            throw new DecisionException(409, "Transição inválida.");
        }
        order.setStatusType(to);
        if (to == StatusType.CLOSED) {
            order.setClosingDate(LocalDateTime.now());
        }
        service.saveServiceOrder(order);
        registry.counter("service_orders_transitions", "origem", "WAITING_APPROVAL", "destino", to.name()).increment();
        return toDto(order);
    }

    private ServiceOrder load(Long id) {
        return repository.findById(id).orElseThrow(() -> new DecisionException(404, "Ordem não encontrada."));
    }

    private static ServiceOrderDetailsDTO toDto(ServiceOrder o) {
        return new ServiceOrderDetailsDTO(o.getOidServiceOrder(), o.getStatusType(), o.getCustomerName(),
                o.getServiceOrderType(), o.getJobDescription(), o.getOpenDate(), o.getClosingDate(), o.getResponsible());
    }
}
