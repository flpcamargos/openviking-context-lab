package evaluation;

import com.orderservice.OrderServiceApplication;
import com.orderservice.enumeration.ContactType;
import com.orderservice.enumeration.ServiceOrderType;
import com.orderservice.enumeration.StatusType;
import com.orderservice.model.ServiceOrder;
import com.orderservice.repository.ServiceOrderRepository;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.ConfigurableApplicationContext;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** A aplicação de verdade, com H2 e porta livre, exercitada só por HTTP. O repositório serve para montar e conferir os dados. */
final class RunningApp implements AutoCloseable {

    record Reply(int status, String contentType, String body) {
        JsonNode json() {
            return JsonMapper.shared().readTree(body);
        }
    }

    record Sample(String name, Map<String, String> labels) {
    }

    private static final Pattern SAMPLE = Pattern.compile("^([a-zA-Z_:][\\w:]*)(?:\\{(.*)})? (\\S+)$");
    private static final Pattern LABEL = Pattern.compile("(\\w+)=\"((?:[^\"\\\\]|\\\\.)*)\"");

    private final ConfigurableApplicationContext context;
    private final ServiceOrderRepository repository;
    private final HttpClient http = HttpClient.newHttpClient();

    RunningApp() {
        context = new SpringApplicationBuilder(OrderServiceApplication.class).run(
                "--server.port=0",
                "--spring.datasource.url=jdbc:h2:mem:" + UUID.randomUUID() + ";DB_CLOSE_DELAY=-1",
                "--spring.datasource.username=sa",
                "--spring.datasource.password=",
                "--spring.quartz.auto-startup=false",
                "--spring.jpa.show-sql=false");
        repository = context.getBean(ServiceOrderRepository.class);
    }

    ServiceOrder save(StatusType status) {
        ServiceOrder order = new ServiceOrder();
        order.setCustomerName("Maria");
        order.setAddress("Rua Sigilosa");
        order.setTaxIdNumber("08901432692");
        order.setContactType(ContactType.PHONE);
        order.setContact("+55999999999");
        order.setServiceOrderType(ServiceOrderType.CORRECTIVE_MAINTENANCE);
        order.setJobDescription("Troca de lampadas do corredor");
        order.setOpenDate(LocalDateTime.of(2026, 1, 10, 9, 30));
        order.setClosingDate(LocalDateTime.of(2030, 1, 11, 9, 30));
        order.setResponsible("Felipe.Ribeiro");
        order.setStatusType(status);
        return reload(repository.save(order).getOidServiceOrder());
    }

    ServiceOrder reload(Long id) {
        return repository.findById(id).orElseThrow();
    }

    Reply get(String path) {
        return send(HttpRequest.newBuilder(uri(path)).GET().build());
    }

    Reply post(String path) {
        return send(HttpRequest.newBuilder(uri(path)).POST(HttpRequest.BodyPublishers.noBody()).build());
    }

    Map<Sample, Double> metrics() {
        Map<Sample, Double> samples = new LinkedHashMap<>();
        get("/actuator/prometheus").body().lines().map(SAMPLE::matcher).filter(Matcher::matches).forEach(m -> {
            Map<String, String> labels = new LinkedHashMap<>();
            Matcher label = LABEL.matcher(m.group(2) == null ? "" : m.group(2));
            while (label.find()) {
                labels.put(label.group(1), label.group(2));
            }
            samples.put(new Sample(m.group(1), labels), Double.parseDouble(m.group(3)));
        });
        return samples;
    }

    /** Quanto subiu, entre dois retratos, cada amostra que cita os dois status em labels, com qualquer nome de métrica. */
    static Map<Sample, Double> transitionDelta(Map<Sample, Double> before, Map<Sample, Double> after, StatusType from, StatusType to) {
        Map<Sample, Double> delta = new LinkedHashMap<>();
        after.forEach((sample, value) -> {
            double change = value - before.getOrDefault(sample, 0.0);
            var values = sample.labels().values().stream().map(v -> v.toUpperCase().replace('-', '_')).toList();
            if (change != 0 && !sample.name().endsWith("_created") && values.contains(from.name()) && values.contains(to.name())) {
                delta.put(sample, change);
            }
        });
        return delta;
    }

    private URI uri(String path) {
        return URI.create("http://localhost:" + context.getEnvironment().getProperty("local.server.port") + path);
    }

    private Reply send(HttpRequest request) {
        try {
            HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());
            return new Reply(response.statusCode(), response.headers().firstValue("Content-Type").orElse(""), response.body());
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    @Override
    public void close() {
        context.close();
    }
}
