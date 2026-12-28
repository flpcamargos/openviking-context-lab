package evaluation;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

import com.orderservice.enumeration.StatusType;
import com.orderservice.model.ServiceOrder;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.junit.jupiter.params.provider.ValueSource;
import tools.jackson.databind.JsonNode;

/** Critérios de aceitação da spec aprovacao-ordens. Só depende do que a spec diz: rotas, status HTTP, campos e efeitos. */
class AcceptanceTest {

    private static final String ORDERS = "/v1/service-orders/";
    private static RunningApp app;

    @BeforeAll
    static void start() {
        app = new RunningApp();
    }

    @AfterAll
    static void stop() {
        if (app != null) {
            app.close();
        }
    }

    @Test
    void r01_r02_consultaDevolveSoOsCamposDaSpec() {
        ServiceOrder order = app.save(StatusType.OPEN);

        RunningApp.Reply reply = app.get(ORDERS + order.getOidServiceOrder());

        assertThat(reply.status()).isEqualTo(200);
        assertThatIsTheOrder(reply.json(), order, "OPEN");
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "/approval", "/rejection"})
    void r03_r07_r10_r13_idInexistenteResponde404ComMensagem(String action) {
        String path = ORDERS + "999999" + action;

        RunningApp.Reply reply = action.isEmpty() ? app.get(path) : app.post(path);

        assertThat(reply.status()).isEqualTo(404);
        assertThatExplainsTheReason(reply);
    }

    @Test
    void r04_aprovarLevaParaReadyRun() {
        ServiceOrder order = app.save(StatusType.WAITING_APPROVAL);

        RunningApp.Reply reply = app.post(ORDERS + order.getOidServiceOrder() + "/approval");

        assertThat(reply.status()).isEqualTo(200);
        assertThatIsTheOrder(reply.json(), order, "READY_RUN");
        ServiceOrder saved = app.reload(order.getOidServiceOrder());
        assertThat(saved.getStatusType()).isEqualTo(StatusType.READY_RUN);
        assertThat(saved.getClosingDate()).isEqualTo(order.getClosingDate());
    }

    @Test
    void r05_r12_aprovarDeNovoNaoMudaNadaNemConta() {
        Long id = app.save(StatusType.WAITING_APPROVAL).getOidServiceOrder();
        app.post(ORDERS + id + "/approval");
        ServiceOrder approved = app.reload(id);
        var before = app.metrics();

        RunningApp.Reply reply = app.post(ORDERS + id + "/approval");

        assertThat(reply.status()).isEqualTo(200);
        assertThat(reply.json().path("status").asString()).isEqualTo("READY_RUN");
        assertThat(app.reload(id)).isEqualTo(approved);
        var after = app.metrics();
        assertThat(RunningApp.transitionDelta(before, after, StatusType.WAITING_APPROVAL, StatusType.READY_RUN)).isEmpty();
        assertThat(RunningApp.transitionDelta(before, after, StatusType.READY_RUN, StatusType.READY_RUN)).isEmpty();
    }

    @ParameterizedTest
    @EnumSource(value = StatusType.class, names = {"OPEN", "PROCESSING", "PAUSED", "CLOSED"})
    void r06_r12_r13_aprovarEmOutroStatusResponde409(StatusType status) {
        assertThatIsRefused(status, "/approval", StatusType.READY_RUN);
    }

    @Test
    void r08_recusarEncerraEGravaOMomento() {
        ServiceOrder order = app.save(StatusType.WAITING_APPROVAL);

        RunningApp.Reply reply = app.post(ORDERS + order.getOidServiceOrder() + "/rejection");

        assertThat(reply.status()).isEqualTo(200);
        ServiceOrder saved = app.reload(order.getOidServiceOrder());
        assertThat(saved.getStatusType()).isEqualTo(StatusType.CLOSED);
        assertThat(saved.getClosingDate()).isCloseTo(LocalDateTime.now(), within(1, ChronoUnit.MINUTES));
        assertThatIsTheOrder(reply.json(), saved, "CLOSED");
    }

    @ParameterizedTest
    @EnumSource(value = StatusType.class, names = {"OPEN", "PROCESSING", "PAUSED", "READY_RUN", "CLOSED"})
    void r09_r12_r13_recusarEmOutroStatusResponde409(StatusType status) {
        assertThatIsRefused(status, "/rejection", StatusType.CLOSED);
    }

    @ParameterizedTest
    @EnumSource(value = StatusType.class, names = {"READY_RUN", "CLOSED"})
    void r11_cadaTransicaoSomaUmNoContador(StatusType to) {
        String action = to == StatusType.READY_RUN ? "/approval" : "/rejection";
        Long first = app.save(StatusType.WAITING_APPROVAL).getOidServiceOrder();
        Long second = app.save(StatusType.WAITING_APPROVAL).getOidServiceOrder();
        app.post(ORDERS + first + action);
        var before = app.metrics();

        app.post(ORDERS + second + action);

        var delta = RunningApp.transitionDelta(before, app.metrics(), StatusType.WAITING_APPROVAL, to);
        assertThat(delta).as("amostra com os status de origem e destino em labels").isNotEmpty();
        assertThat(delta.values()).containsOnly(1.0);
    }

    private static void assertThatIsRefused(StatusType status, String action, StatusType target) {
        ServiceOrder order = app.save(status);
        var before = app.metrics();

        RunningApp.Reply reply = app.post(ORDERS + order.getOidServiceOrder() + action);

        assertThat(reply.status()).isEqualTo(409);
        assertThatExplainsTheReason(reply);
        assertThat(app.reload(order.getOidServiceOrder())).isEqualTo(order);
        assertThat(RunningApp.transitionDelta(before, app.metrics(), status, target)).isEmpty();
    }

    /** Aceita qualquer formato de corpo: o formato é convenção do projeto, não critério de aceitação. */
    private static void assertThatExplainsTheReason(RunningApp.Reply reply) {
        assertThat(reply.body()).isNotBlank();
        JsonNode json = reply.json();
        assertThat(json.path("detail").asString("") + json.path("message").asString("") + json.path("mensagem").asString(""))
                .as("mensagem do erro").isNotBlank().isNotEqualTo("No message available");
    }

    private static void assertThatIsTheOrder(JsonNode json, ServiceOrder order, String status) {
        assertThat(json.propertyNames()).containsExactlyInAnyOrder("id", "status", "customerName", "serviceOrderType",
                "jobDescription", "openDate", "closingDate", "responsible");
        assertThat(json.path("id").asLong()).isEqualTo(order.getOidServiceOrder());
        assertThat(json.path("status").asString()).isEqualTo(status);
        assertThat(json.path("customerName").asString()).isEqualTo(order.getCustomerName());
        assertThat(json.path("serviceOrderType").asString()).isEqualTo(order.getServiceOrderType().name());
        assertThat(json.path("jobDescription").asString()).isEqualTo(order.getJobDescription());
        assertThat(json.path("responsible").asString()).isEqualTo(order.getResponsible());
        assertThat(LocalDateTime.parse(json.path("openDate").asString())).isEqualTo(order.getOpenDate());
        assertThat(LocalDateTime.parse(json.path("closingDate").asString()))
                .isCloseTo(order.getClosingDate(), within(1, ChronoUnit.SECONDS));
    }
}
