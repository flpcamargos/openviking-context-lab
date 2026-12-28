package com.orderservice.approval;

import com.orderservice.enumeration.StatusType;
import com.orderservice.model.ServiceOrder;
import com.orderservice.repository.ServiceOrderRepository;
import io.micrometer.core.instrument.MeterRegistry;
import java.time.LocalDateTime;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
class ApprovalService {

    private final ServiceOrderRepository repository;
    private final MeterRegistry registry;

    @Transactional(readOnly = true)
    public ServiceOrder find(Long orderId) {
        return repository.findById(orderId).orElseThrow(() -> new ApprovalException(
                ApprovalAppExceptionCode.ORDER_NOT_FOUND, "Não existe ordem de serviço com o id " + orderId + "."));
    }

    @Transactional
    public ServiceOrder approve(Long orderId) {
        ServiceOrder order = find(orderId);
        if (order.getStatusType() == StatusType.READY_RUN) {
            return order;
        }
        requireWaitingApproval(order, "aprovada");
        return changeStatus(order, StatusType.READY_RUN);
    }

    @Transactional
    public ServiceOrder reject(Long orderId) {
        ServiceOrder order = find(orderId);
        requireWaitingApproval(order, "recusada");
        order.setClosingDate(LocalDateTime.now());
        return changeStatus(order, StatusType.CLOSED);
    }

    private static void requireWaitingApproval(ServiceOrder order, String decision) {
        if (order.getStatusType() != StatusType.WAITING_APPROVAL) {
            throw new ApprovalException(ApprovalAppExceptionCode.TRANSITION_NOT_ALLOWED, "A ordem "
                    + order.getOidServiceOrder() + " está em " + order.getStatusType() + " e não pode ser " + decision + ".");
        }
    }

    private ServiceOrder changeStatus(ServiceOrder order, StatusType to) {
        StatusType from = order.getStatusType();
        order.setStatusType(to);
        // saveAndFlush: o contador só sobe depois que o banco aceitou a mudança
        ServiceOrder saved = repository.saveAndFlush(order);
        registry.counter("approval.transition", "from", from.name(), "to", to.name()).increment();
        return saved;
    }
}
