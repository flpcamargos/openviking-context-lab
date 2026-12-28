package com.orderservice.approval;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.orderservice.enumeration.StatusType;
import com.orderservice.model.ServiceOrder;
import com.orderservice.repository.ServiceOrderRepository;
import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class ApprovalServiceTest {

    @Mock
    private ServiceOrderRepository repository;

    private final SimpleMeterRegistry registry = new SimpleMeterRegistry();
    private ApprovalService service;

    @BeforeEach
    void init() {
        service = new ApprovalService(repository, registry);
    }

    @Test
    void dadaOrdemAguardando_quandoAprovar_deveContarATransicao() {
        ServiceOrder order = order(StatusType.WAITING_APPROVAL);
        when(repository.saveAndFlush(order)).thenReturn(order);

        assertThat(service.approve(1L).getStatusType()).isEqualTo(StatusType.READY_RUN);

        assertThat(registry.get("approval.transition").tags("from", "WAITING_APPROVAL", "to", "READY_RUN").counter().count())
                .isEqualTo(1);
    }

    @Test
    void dadaOrdemAberta_quandoAprovar_deveRecusarTransicao() {
        order(StatusType.OPEN);

        assertThatThrownBy(() -> service.approve(1L)).isInstanceOf(ApprovalException.class);

        verify(repository, never()).saveAndFlush(any());
    }

    private ServiceOrder order(StatusType status) {
        ServiceOrder order = new ServiceOrder();
        order.setOidServiceOrder(1L);
        order.setStatusType(status);
        when(repository.findById(1L)).thenReturn(Optional.of(order));
        return order;
    }
}
