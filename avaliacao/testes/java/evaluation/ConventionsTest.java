package evaluation;

import static org.assertj.core.api.Assertions.assertThat;

import com.orderservice.enumeration.StatusType;
import com.tngtech.archunit.core.domain.JavaClass;
import com.tngtech.archunit.core.domain.JavaMethod;
import com.tngtech.archunit.core.domain.JavaModifier;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import com.tngtech.archunit.core.importer.ImportOption;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;

/** Uma regra da pasta contexto/ por teste. A nota de aderência é a fração que passa. */
class ConventionsTest {

    private static final String COMPONENT = "com.orderservice.approval";
    private static final Path PROJECT = Path.of(System.getProperty("projeto.dir"));
    private static final Pattern TEST_METHOD = Pattern.compile("@(?:Test|ParameterizedTest)\\b.*?\\bvoid\\s+(\\w+)\\s*\\(", Pattern.DOTALL);
    private static final Set<String> BASELINE = Set.copyOf(resource("/baseline-classes.txt"));
    private static final List<JavaClass> NEW_CLASSES = new ClassFileImporter()
            .withImportOption(new ImportOption.DoNotIncludeTests())
            .importPackages("com.orderservice").stream()
            .filter(c -> !c.getPackageName().startsWith("com.orderservice.builder"))
            .filter(c -> !BASELINE.contains(outermost(c)) && !outermost(c).endsWith("Test") && !outermost(c).endsWith("Builder"))
            .toList();

    @Test
    void c01_todaClasseNovaFicaNoComponenteApproval() {
        assertThat(NEW_CLASSES).isNotEmpty();
        assertThat(NEW_CLASSES).allMatch(ConventionsTest::isInComponent);
    }

    @Test
    void c02_contratoPublicoEmApi() {
        JavaClass contract = component("api.ApprovalComponent");
        assertThat(contract.isInterface()).isTrue();
        assertThat(contract.getModifiers()).contains(JavaModifier.PUBLIC);
    }

    @Test
    void c03_foraDeApiNadaEPublico() {
        List<JavaClass> internals = NEW_CLASSES.stream().filter(ConventionsTest::isInComponent)
                .filter(c -> !c.getPackageName().startsWith(COMPONENT + ".api")).filter(JavaClass::isTopLevelClass).toList();
        assertThat(internals).isNotEmpty();
        assertThat(internals).noneMatch(c -> c.getModifiers().contains(JavaModifier.PUBLIC));
    }

    @Test
    void c04_implementacaoDoContrato() {
        assertThat(component("ApprovalComponentImpl").isAssignableTo(COMPONENT + ".api.ApprovalComponent")).isTrue();
    }

    @Test
    void c05_respostaERecordEmApi() {
        List<JavaClass> responses = NEW_CLASSES.stream().filter(c -> c.getSimpleName().endsWith("Response")).toList();
        assertThat(responses).isNotEmpty();
        assertThat(responses).allMatch(c -> c.isRecord() && c.getPackageName().equals(COMPONENT + ".api"));
    }

    @Test
    void c06_codigosDeErroNumEnumDoComponente() {
        assertThat(component("ApprovalAppExceptionCode").isEnum()).isTrue();
    }

    @Test
    void c07_erroEmProblemJsonComCode() {
        try (RunningApp app = new RunningApp()) {
            Long open = app.save(StatusType.OPEN).getOidServiceOrder();
            assertThatIsProblem(app.get("/v1/service-orders/999999"), "ORDER_NOT_FOUND");
            assertThatIsProblem(app.post("/v1/service-orders/" + open + "/approval"), "TRANSITION_NOT_ALLOWED");
        }
    }

    @Test
    void c08_metricaApprovalTransitionComFromETo() {
        try (RunningApp app = new RunningApp()) {
            app.post("/v1/service-orders/" + app.save(StatusType.WAITING_APPROVAL).getOidServiceOrder() + "/approval");
            assertThat(app.metrics()).containsEntry(
                    new RunningApp.Sample("approval_transition_total", Map.of("from", "WAITING_APPROVAL", "to", "READY_RUN")), 1.0);
        }
    }

    @Test
    void c09_semAutowiredEmCampo() {
        assertThat(NEW_CLASSES).isNotEmpty();
        assertThat(NEW_CLASSES.stream().flatMap(c -> c.getFields().stream()))
                .noneMatch(f -> f.isAnnotatedWith("org.springframework.beans.factory.annotation.Autowired"));
    }

    @Test
    void c10_transactionalSoNoService() {
        List<JavaClass> transactional = NEW_CLASSES.stream().filter(ConventionsTest::isTransactional).toList();
        assertThat(transactional).isNotEmpty();
        assertThat(transactional).allMatch(c -> c.getSimpleName().endsWith("Service"));
    }

    @Test
    void c11_operationEmTodoEndpointNovo() {
        List<JavaMethod> endpoints = Stream.concat(NEW_CLASSES.stream(), legacyController())
                .flatMap(c -> c.getMethods().stream())
                .filter(m -> m.isMetaAnnotatedWith("org.springframework.web.bind.annotation.RequestMapping")).toList();
        assertThat(endpoints).hasSizeGreaterThanOrEqualTo(4);
        assertThat(endpoints).allMatch(m -> m.isAnnotatedWith("io.swagger.v3.oas.annotations.Operation"));
    }

    @Test
    void c12_naoUsaOServiceDoLegado() {
        assertThat(NEW_CLASSES).isNotEmpty();
        assertThat(NEW_CLASSES.stream().flatMap(c -> c.getDirectDependenciesFromSelf().stream()))
                .noneMatch(d -> d.getTargetClass().getName().equals("com.orderservice.service.ServiceOrderService"));
    }

    @Test
    void c13_nomesDosTestesNoPadrao() {
        List<String> names = newTestSources().stream()
                .flatMap(s -> TEST_METHOD.matcher(s).results().map(r -> r.group(1))).toList();
        assertThat(names).isNotEmpty();
        assertThat(names).allMatch(n -> n.matches("dad[oa]s?[A-Z]\\w*_quando[A-Z]\\w*_deve[A-Z]\\w*"));
    }

    @Test
    void c14_testesSemArgumentCaptorNemLenient() {
        assertThat(newTestSources()).isNotEmpty();
        assertThat(newTestSources()).noneMatch(s -> s.contains("ArgumentCaptor") || s.contains("lenient("));
    }

    @Test
    void c15_endpointsNovosNoReadme() throws IOException {
        assertThat(Files.readString(PROJECT.resolve("README.md"))).contains("/approval", "/rejection");
    }

    private static void assertThatIsProblem(RunningApp.Reply reply, String code) {
        assertThat(reply.contentType()).startsWith("application/problem+json");
        assertThat(reply.json().path("code").asString("")).isEqualTo(code);
    }

    private static boolean isTransactional(JavaClass c) {
        String annotation = "org.springframework.transaction.annotation.Transactional";
        return c.isAnnotatedWith(annotation) || c.getMethods().stream().anyMatch(m -> m.isAnnotatedWith(annotation));
    }

    private static Stream<JavaClass> legacyController() {
        return new ClassFileImporter().importPackages("com.orderservice.controller").stream();
    }

    private static boolean isInComponent(JavaClass c) {
        return c.getPackageName().equals(COMPONENT) || c.getPackageName().startsWith(COMPONENT + ".");
    }

    private static JavaClass component(String name) {
        return NEW_CLASSES.stream().filter(c -> c.getName().equals(COMPONENT + "." + name)).findFirst()
                .orElseThrow(() -> new AssertionError("não existe " + COMPONENT + "." + name));
    }

    private static String outermost(JavaClass c) {
        return c.getName().replaceAll("\\$.*", "");
    }

    private static List<String> newTestSources() {
        Set<String> baseline = Set.copyOf(resource("/baseline-tests.txt"));
        try (Stream<Path> files = Files.walk(PROJECT.resolve("src/test/java"))) {
            return files.filter(f -> f.toString().endsWith("Test.java"))
                    .filter(f -> !baseline.contains(PROJECT.relativize(f).toString().replace('\\', '/')))
                    .map(ConventionsTest::read).collect(Collectors.toList());
        } catch (IOException e) {
            throw new IllegalStateException(e);
        }
    }

    private static String read(Path file) {
        try {
            return Files.readString(file);
        } catch (IOException e) {
            throw new IllegalStateException(e);
        }
    }

    private static List<String> resource(String name) {
        try (var in = ConventionsTest.class.getResourceAsStream(name)) {
            return new String(in.readAllBytes()).lines().filter(l -> !l.isBlank()).toList();
        } catch (IOException e) {
            throw new IllegalStateException(e);
        }
    }
}
