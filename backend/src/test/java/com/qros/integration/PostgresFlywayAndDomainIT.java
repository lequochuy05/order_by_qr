package com.qros.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.qros.modules.analytics.service.DailySummaryRefreshService;
import com.qros.modules.auth.service.AdminSessionRevocationService;
import com.qros.modules.inventory.model.InventoryItem;
import com.qros.modules.inventory.model.RecipeItem;
import com.qros.modules.inventory.repository.InventoryItemRepository;
import com.qros.modules.inventory.repository.RecipeItemRepository;
import com.qros.modules.menu.model.Category;
import com.qros.modules.menu.model.Combo;
import com.qros.modules.menu.model.ComboItem;
import com.qros.modules.menu.model.MenuItem;
import com.qros.modules.menu.repository.CategoryRepository;
import com.qros.modules.menu.repository.ComboRepository;
import com.qros.modules.menu.repository.MenuItemRepository;
import com.qros.modules.order.dto.request.OrderItemRequest;
import com.qros.modules.order.dto.request.StaffCreateOrderRequest;
import com.qros.modules.order.model.Order;
import com.qros.modules.order.model.OrderItem;
import com.qros.modules.order.model.enums.OrderItemStatus;
import com.qros.modules.order.model.enums.OrderItemType;
import com.qros.modules.order.model.enums.OrderStatus;
import com.qros.modules.order.model.enums.OrderType;
import com.qros.modules.order.model.enums.PaymentStatus;
import com.qros.modules.order.repository.OrderRepository;
import com.qros.modules.order.service.OrderCreationService;
import com.qros.modules.order.service.OrderItemWorkflowService;
import com.qros.modules.order.service.OrderStatusService;
import com.qros.modules.payment.dto.request.PaymentCreateRequest;
import com.qros.modules.payment.service.PaymentPersistenceService;
import com.qros.modules.promotion.model.Voucher;
import com.qros.modules.promotion.model.enums.VoucherType;
import com.qros.modules.promotion.repository.VoucherRepository;
import com.qros.modules.settings.service.SystemSettingsService;
import com.qros.modules.table.dto.request.TableMergeRequest;
import com.qros.modules.table.model.DiningTable;
import com.qros.modules.table.model.enums.TableStatus;
import com.qros.modules.table.repository.DiningTableRepository;
import com.qros.modules.table.service.TableMergeService;
import com.qros.modules.user.dto.request.UpdateUserRequest;
import com.qros.modules.user.model.User;
import com.qros.modules.user.model.enums.UserRole;
import com.qros.modules.user.model.enums.UserStatus;
import com.qros.modules.user.repository.UserRepository;
import com.qros.modules.user.service.UserService;
import com.qros.shared.enums.PaymentMethod;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import com.qros.shared.idempotency.IdempotencyRequestRepository;
import com.qros.shared.security.CachedUserPrincipal;
import com.qros.shared.security.JwtProperties;
import com.qros.shared.security.JwtService;
import com.qros.shared.security.UserAccountValidator;
import com.qros.shared.security.UserTokenVersionLookup;
import com.qros.shared.time.AppTime;
import com.redis.testcontainers.RedisContainer;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.transaction.support.TransactionTemplate;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.MOCK)
@Testcontainers(disabledWithoutDocker = true)
class PostgresFlywayAndDomainIT {

    @Container
    static final PostgreSQLContainer POSTGRES = new PostgreSQLContainer("postgres:16-alpine")
            .withDatabaseName("qros_it")
            .withUsername("qros_it")
            .withPassword("qros_it")
            .withEnv("TZ", "Asia/Ho_Chi_Minh")
            .withEnv("PGTZ", "Asia/Ho_Chi_Minh");

    @Container
    static final RedisContainer REDIS = new RedisContainer("redis:7-alpine");

    @DynamicPropertySource
    static void registerProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", POSTGRES::getJdbcUrl);
        registry.add("spring.datasource.username", POSTGRES::getUsername);
        registry.add("spring.datasource.password", POSTGRES::getPassword);
        registry.add("spring.jpa.hibernate.ddl-auto", () -> "validate");
        registry.add("spring.flyway.enabled", () -> "true");
        registry.add("spring.cache.type", () -> "redis");
        registry.add("spring.data.redis.host", REDIS::getRedisHost);
        registry.add("spring.data.redis.port", REDIS::getRedisPort);
        registry.add("spring.data.redis.ssl.enabled", () -> "false");
        registry.add("security.jwt.secret", () -> "integration-test-jwt-secret-key-with-at-least-32-bytes");
        registry.add("cloudinary.cloud_name", () -> "test-cloud");
        registry.add("cloudinary.api_key", () -> "test-key");
        registry.add("cloudinary.api_secret", () -> "test-secret");
        registry.add("payos.client-id", () -> "test-client-id");
        registry.add("payos.api-key", () -> "test-api-key");
        registry.add("payos.checksum-key", () -> "test-checksum-key");
        registry.add("app.base-url", () -> "https://api.qros.test");
        registry.add("app.frontend.base-url", () -> "https://app.qros.test");
        registry.add("app.security.qr-secret", () -> "integration-test-qr-secret-key-32-chars");
        registry.add("spring.mail.host", () -> "localhost");
        registry.add("management.health.mail.enabled", () -> "false");
        registry.add("spring.jpa.properties.hibernate.jdbc.time_zone", () -> "Asia/Ho_Chi_Minh");
    }

    @MockitoBean
    private JavaMailSender javaMailSender;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private TransactionTemplate transactionTemplate;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private MenuItemRepository menuItemRepository;

    @Autowired
    private ComboRepository comboRepository;

    @Autowired
    private VoucherRepository voucherRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private IdempotencyRequestRepository idempotencyRequestRepository;

    @Autowired
    private DailySummaryRefreshService dailySummaryRefreshService;

    @Autowired
    private SystemSettingsService systemSettingsService;

    @Autowired
    private UserService userService;

    @Autowired
    private UserTokenVersionLookup userTokenVersionLookup;

    @Autowired
    private AdminSessionRevocationService adminSessionRevocationService;

    @Autowired
    private JwtProperties jwtProperties;

    @Autowired
    private org.springframework.cache.CacheManager cacheManager;

    @Autowired
    private InventoryItemRepository inventoryItemRepository;

    @Autowired
    private RecipeItemRepository recipeItemRepository;

    @Autowired
    private OrderCreationService orderCreationService;

    @Autowired
    private OrderItemWorkflowService orderItemWorkflowService;

    @Autowired
    private OrderStatusService orderStatusService;

    @Autowired
    private PaymentPersistenceService paymentPersistenceService;

    @Autowired
    private DiningTableRepository diningTableRepository;

    @Autowired
    private TableMergeService tableMergeService;

    @Autowired
    private com.qros.modules.analytics.service.AnalyticsService analyticsService;

    @Autowired
    private com.qros.modules.order.service.OrderQueryService orderQueryService;

    @Autowired
    private com.qros.modules.inventory.service.StockMovementService stockMovementService;

    @Autowired
    private com.qros.modules.auth.service.SecurityAuditLogService securityAuditLogService;

    @Test
    void flywayV1ToV126IndexesColumnWidthsAndCheckConstraintsAreEnforcedOnPostgres16() {
        List<String> droppedIndexes = List.of(
                "uk_category_name_active",
                "uk_menu_item_name_active",
                "uk_combos_name_active",
                "idx_menu_item_name_gin",
                "idx_category_name_gin");
        Integer duplicateCount = jdbcTemplate.queryForObject("""
                SELECT COUNT(*) FROM pg_indexes
                WHERE schemaname = 'public'
                  AND indexname IN (
                      'uk_category_name_active',
                      'uk_menu_item_name_active',
                      'uk_combos_name_active',
                      'idx_menu_item_name_gin',
                      'idx_category_name_gin'
                  )
                """, Integer.class);
        assertThat(duplicateCount)
                .as("Dropped duplicate indexes %s", droppedIndexes)
                .isZero();

        Integer factCreatedIdx = jdbcTemplate.queryForObject("""
                SELECT COUNT(*) FROM pg_indexes
                WHERE schemaname = 'public'
                  AND indexname = 'idx_order_reporting_fact_created_at_desc'
                """, Integer.class);
        assertThat(factCreatedIdx).isEqualTo(1);

        // ISSUE-023: users.avatar_url widened to VARCHAR(500) and full_name to VARCHAR(100)
        String longAvatarUrl = "https://res.cloudinary.com/demo/image/upload/" + "a".repeat(260) + ".png";
        String longFullName = "N".repeat(95);
        User user = User.builder()
                .email("long-avatar@qros.test")
                .password("$2a$10$abcdefghijklmnopqrstuv1234567890123456789012345678901")
                .fullName(longFullName)
                .avatarUrl(longAvatarUrl)
                .role(UserRole.STAFF)
                .status(UserStatus.ACTIVE)
                .build();
        User savedUser = userRepository.saveAndFlush(user);
        assertThat(savedUser.getAvatarUrl()).hasSizeGreaterThan(300);
        assertThat(savedUser.getFullName()).hasSize(95);

        // ISSUE-029: CHECK constraints reject negative unit_cost and out-of-range promotion percent
        assertThatThrownBy(() -> jdbcTemplate.update("""
                        INSERT INTO inventory_items (name, unit, quantity_on_hand, reserved_quantity, low_stock_threshold, unit_cost, active, is_deleted, version)
                        VALUES ('Bad Cost Item', 'kg', 10, 0, 1, -500, true, false, 0)
                        """)).isInstanceOf(DataIntegrityViolationException.class);

        assertThatThrownBy(() -> jdbcTemplate.update("""
                        INSERT INTO promotions (name, discount_percent, start_time, end_time, active, is_deleted)
                        VALUES ('Invalid 150%', 150.00, '10:00:00', '12:00:00', true, false)
                        """)).isInstanceOf(DataIntegrityViolationException.class);

        // ISSUE-075: SystemSettings snapshot caches cleanly in Redis without Hibernate entity proxy errors
        assertThat(systemSettingsService.getSettings().restaurantName()).isNotBlank();
        assertThat(systemSettingsService.getSettingsEntity().getRestaurantName())
                .isNotBlank();
    }

    @Test
    void sqlDeleteWithVersionAndNotFoundIgnoreWorkOnRealPostgres() {
        Voucher voucher = Voucher.builder()
                .code("ITVOUCHER10")
                .type(VoucherType.PERCENTAGE)
                .discountPercent(BigDecimal.valueOf(10))
                .validFrom(AppTime.now().minusDays(1))
                .validTo(AppTime.now().plusDays(1))
                .active(true)
                .build();
        Voucher savedVoucher = voucherRepository.saveAndFlush(voucher);
        voucherRepository.delete(savedVoucher);
        voucherRepository.flush();
        assertThat(voucherRepository.findById(savedVoucher.getId())).isEmpty();

        Category category = categoryRepository.saveAndFlush(
                Category.builder().name("IT SoftDel Cat").active(true).build());
        MenuItem item = menuItemRepository.saveAndFlush(MenuItem.builder()
                .name("IT SoftDel Pho")
                .price(BigDecimal.valueOf(55000))
                .available(true)
                .category(category)
                .build());

        Order order = Order.builder()
                .orderType(OrderType.TAKEAWAY)
                .status(OrderStatus.SERVING)
                .paymentStatus(PaymentStatus.PENDING)
                .subtotalAmount(BigDecimal.valueOf(55000))
                .discountAmount(BigDecimal.valueOf(8250))
                .appliedPromotionPercent(BigDecimal.valueOf(15))
                .finalAmount(BigDecimal.valueOf(46750))
                .build();
        OrderItem orderItem = OrderItem.builder()
                .itemType(OrderItemType.MENU_ITEM)
                .menuItem(item)
                .itemNameSnapshot("IT SoftDel Pho")
                .quantity(1)
                .unitPrice(BigDecimal.valueOf(55000))
                .lineTotal(BigDecimal.valueOf(55000))
                .status(OrderItemStatus.PENDING)
                .build();
        order.addItem(orderItem);
        Order savedOrder = orderRepository.saveAndFlush(order);

        // Soft-delete referenced menu item, then read historical order cleanly via @NotFound(IGNORE)
        menuItemRepository.delete(item);
        menuItemRepository.flush();

        Order reloaded = transactionTemplate.execute(
                status -> orderRepository.findDetailById(savedOrder.getId()).orElseThrow());
        assertThat(reloaded.getAppliedPromotionPercent()).isEqualByComparingTo("15.00");
        assertThat(reloaded.getOrderItems()).hasSize(1);
        assertThat(reloaded.getOrderItems().iterator().next().getItemNameSnapshot())
                .isEqualTo("IT SoftDel Pho");

        // Soft-delete Order (2-param @SQLDelete id + version)
        orderRepository.delete(reloaded);
        orderRepository.flush();
        assertThat(orderRepository.findById(savedOrder.getId())).isEmpty();
    }

    @Test
    void reportingTriggerAndDailySummaryPopulateComboFallbackThumbnail() {
        Category category = categoryRepository.saveAndFlush(
                Category.builder().name("IT Combo Cat").active(true).build());
        String expectedThumb = "https://res.cloudinary.com/demo/image/upload/v1/pho-combo-thumb.jpg";
        MenuItem pho = menuItemRepository.saveAndFlush(MenuItem.builder()
                .name("IT Pho Dac Biet")
                .price(BigDecimal.valueOf(65000))
                .img(expectedThumb)
                .available(true)
                .category(category)
                .build());
        Combo combo = Combo.builder()
                .name("IT Combo Sang")
                .price(BigDecimal.valueOf(89000))
                .active(true)
                .available(true)
                .build();
        combo.getItems()
                .add(ComboItem.builder().combo(combo).menuItem(pho).quantity(1).build());
        Combo savedCombo = comboRepository.saveAndFlush(combo);

        Order paidOrder = Order.builder()
                .orderType(OrderType.TAKEAWAY)
                .status(OrderStatus.COMPLETED)
                .paymentStatus(PaymentStatus.PAID)
                .paymentMethod(PaymentMethod.CASH)
                .subtotalAmount(BigDecimal.valueOf(89000))
                .discountAmount(BigDecimal.ZERO)
                .finalAmount(BigDecimal.valueOf(89000))
                .paidAmount(BigDecimal.valueOf(89000))
                .build();
        paidOrder.addItem(OrderItem.builder()
                .itemType(OrderItemType.COMBO)
                .combo(savedCombo)
                .itemNameSnapshot("IT Combo Sang")
                .quantity(2)
                .unitPrice(BigDecimal.valueOf(89000))
                .lineTotal(BigDecimal.valueOf(178000))
                .status(OrderItemStatus.FINISHED)
                .build());
        Order savedOrder = orderRepository.saveAndFlush(paidOrder);

        LocalDate businessDate = jdbcTemplate.queryForObject(
                "SELECT business_date FROM order_reporting_fact WHERE order_id = ?",
                LocalDate.class,
                savedOrder.getId());
        assertThat(businessDate).isNotNull();

        dailySummaryRefreshService.refreshDate(businessDate);

        Map<String, Object> comboSummary = jdbcTemplate.queryForMap("""
                SELECT item_name_snapshot, image_url_snapshot, quantity
                FROM daily_item_sales_summary
                WHERE business_date = ? AND item_type = 'COMBO' AND combo_id = ?
                """, businessDate, savedCombo.getId());
        assertThat(comboSummary.get("item_name_snapshot")).isEqualTo("IT Combo Sang");
        assertThat(comboSummary.get("image_url_snapshot")).isEqualTo(expectedThumb);
        assertThat(((Number) comboSummary.get("quantity")).longValue()).isEqualTo(2L);
    }

    @Test
    void idempotencyClaimBlocksActiveDuplicateAndReclaimsExpiredKeyImmediately() {
        LocalDateTime now = AppTime.now();
        Integer firstClaim = transactionTemplate.execute(status ->
                idempotencyRequestRepository.claim("ORDER_IT", "idem-key-1", "hash-v1", now, now.plusMinutes(10)));
        assertThat(firstClaim).isEqualTo(1);

        Integer activeDuplicate = transactionTemplate.execute(status -> idempotencyRequestRepository.claim(
                "ORDER_IT", "idem-key-1", "hash-v1", now.plusMinutes(1), now.plusMinutes(11)));
        assertThat(activeDuplicate).isZero();

        // Advance createdAt past expires_at -> ON CONFLICT DO UPDATE WHERE expires_at <= EXCLUDED.created_at reclaims
        LocalDateTime afterExpiry = now.plusMinutes(15);
        Integer reclaimed = transactionTemplate.execute(status -> idempotencyRequestRepository.claim(
                "ORDER_IT", "idem-key-1", "hash-v2", afterExpiry, afterExpiry.plusMinutes(10)));
        assertThat(reclaimed).isEqualTo(1);

        String storedHash = jdbcTemplate.queryForObject(
                "SELECT request_hash FROM idempotency_requests WHERE namespace = 'ORDER_IT' AND request_key = 'idem-key-1'",
                String.class);
        assertThat(storedHash).isEqualTo("hash-v2");
    }

    @Test
    void concurrentUserReactivationRespectsFreePlanLimitViaSubscriptionRowLock() throws Exception {
        // Ensure FREE plan active and bring active user count to 4 (1 slot left under freeMaxUsers=5)
        jdbcTemplate.update(
                "UPDATE restaurant_subscriptions SET plan_tier = 'FREE', status = 'ACTIVE', expires_at = NULL WHERE id = 1");
        long existingActive = userRepository.countByStatus(UserStatus.ACTIVE);
        for (long i = existingActive; i < 4; i++) {
            userRepository.saveAndFlush(User.builder()
                    .email("quota-active-" + i + "-" + System.nanoTime() + "@qros.test")
                    .password("$2a$10$abcdefghijklmnopqrstuv1234567890123456789012345678901")
                    .fullName("Quota Active " + i)
                    .role(UserRole.STAFF)
                    .status(UserStatus.ACTIVE)
                    .build());
        }
        User inactiveA = userRepository.saveAndFlush(User.builder()
                .email("quota-inactive-a-" + System.nanoTime() + "@qros.test")
                .password("$2a$10$abcdefghijklmnopqrstuv1234567890123456789012345678901")
                .fullName("Inactive A")
                .role(UserRole.STAFF)
                .status(UserStatus.INACTIVE)
                .build());
        User inactiveB = userRepository.saveAndFlush(User.builder()
                .email("quota-inactive-b-" + System.nanoTime() + "@qros.test")
                .password("$2a$10$abcdefghijklmnopqrstuv1234567890123456789012345678901")
                .fullName("Inactive B")
                .role(UserRole.STAFF)
                .status(UserStatus.INACTIVE)
                .build());

        java.util.concurrent.ExecutorService pool = java.util.concurrent.Executors.newFixedThreadPool(2);
        java.util.concurrent.CountDownLatch ready = new java.util.concurrent.CountDownLatch(2);
        java.util.concurrent.CountDownLatch start = new java.util.concurrent.CountDownLatch(1);
        try {
            java.util.concurrent.Future<String> resA = pool.submit(() -> {
                ready.countDown();
                start.await();
                try {
                    userService.update(
                            inactiveA.getId(),
                            new UpdateUserRequest(
                                    inactiveA.getFullName(),
                                    inactiveA.getEmail(),
                                    null,
                                    UserRole.STAFF,
                                    UserStatus.ACTIVE));
                    return "OK";
                } catch (BusinessException ex) {
                    return ex.getErrorCode().name();
                }
            });
            java.util.concurrent.Future<String> resB = pool.submit(() -> {
                ready.countDown();
                start.await();
                try {
                    userService.update(
                            inactiveB.getId(),
                            new UpdateUserRequest(
                                    inactiveB.getFullName(),
                                    inactiveB.getEmail(),
                                    null,
                                    UserRole.STAFF,
                                    UserStatus.ACTIVE));
                    return "OK";
                } catch (BusinessException ex) {
                    return ex.getErrorCode().name();
                }
            });

            ready.await();
            start.countDown();

            List<String> outcomes = List.of(resA.get(), resB.get());
            assertThat(outcomes).containsExactlyInAnyOrder("OK", ErrorCode.PLAN_LIMIT_EXCEEDED.name());
            assertThat(userRepository.countByStatus(UserStatus.ACTIVE)).isEqualTo(5L);
        } finally {
            pool.shutdownNow();
        }
    }

    @Test
    void concurrentOrderReservationForLastPortionAllowsExactlyOneAndPreventsNegativeStock() throws Exception {
        long suffix = System.nanoTime();
        Category category = categoryRepository.saveAndFlush(Category.builder()
                .name("IT Last Portion Cat " + suffix)
                .active(true)
                .build());
        MenuItem dish = menuItemRepository.saveAndFlush(MenuItem.builder()
                .name("IT Last Portion Dish " + suffix)
                .price(BigDecimal.valueOf(75000))
                .available(true)
                .category(category)
                .build());
        InventoryItem ingredient = inventoryItemRepository.saveAndFlush(InventoryItem.builder()
                .name("IT Last Portion Beef " + suffix)
                .unit("kg")
                .quantityOnHand(new BigDecimal("0.500"))
                .reservedQuantity(BigDecimal.ZERO)
                .lowStockThreshold(new BigDecimal("0.100"))
                .unitCost(new BigDecimal("120000"))
                .active(true)
                .build());
        recipeItemRepository.saveAndFlush(RecipeItem.builder()
                .menuItem(dish)
                .inventoryItem(ingredient)
                .quantityRequired(new BigDecimal("0.500"))
                .build());

        java.util.concurrent.ExecutorService pool = java.util.concurrent.Executors.newFixedThreadPool(2);
        java.util.concurrent.CountDownLatch ready = new java.util.concurrent.CountDownLatch(2);
        java.util.concurrent.CountDownLatch start = new java.util.concurrent.CountDownLatch(1);
        try {
            java.util.concurrent.Callable<String> orderAttempt = () -> {
                ready.countDown();
                start.await();
                try {
                    orderCreationService.createStaffOrder(new StaffCreateOrderRequest(
                            null,
                            List.of(),
                            List.of(new OrderItemRequest(dish.getId(), 1, null, List.of())),
                            null,
                            OrderType.TAKEAWAY,
                            "it-last-portion-" + Thread.currentThread().threadId() + "-" + System.nanoTime()));
                    return "OK";
                } catch (BusinessException ex) {
                    return ex.getErrorCode().name();
                }
            };

            java.util.concurrent.Future<String> resA = pool.submit(orderAttempt);
            java.util.concurrent.Future<String> resB = pool.submit(orderAttempt);

            ready.await();
            start.countDown();

            List<String> outcomes = List.of(resA.get(), resB.get());
            long okCount = outcomes.stream().filter("OK"::equals).count();
            long rejectedCount = outcomes.stream()
                    .filter(code ->
                            ErrorCode.INVENTORY_INSUFFICIENT_STOCK.name().equals(code)
                                    || ErrorCode.MENU_ITEM_NOT_FOUND.name().equals(code))
                    .count();
            assertThat(okCount).as("Outcomes: %s", outcomes).isEqualTo(1L);
            assertThat(rejectedCount).as("Outcomes: %s", outcomes).isEqualTo(1L);

            InventoryItem reloadedIngredient =
                    inventoryItemRepository.findById(ingredient.getId()).orElseThrow();
            assertThat(reloadedIngredient.getQuantityOnHand()).isEqualByComparingTo("0.500");
            assertThat(reloadedIngredient.getReservedQuantity()).isEqualByComparingTo("0.500");
            assertThat(reloadedIngredient.availableQuantity()).isEqualByComparingTo("0.000");

            MenuItem reloadedDish = menuItemRepository.findById(dish.getId()).orElseThrow();
            assertThat(reloadedDish.getAvailable()).isFalse();

            Integer reservedRows = jdbcTemplate.queryForObject(
                    "SELECT COUNT(*) FROM order_item_inventory_reservations WHERE inventory_item_id = ? AND status = 'RESERVED'",
                    Integer.class,
                    ingredient.getId());
            assertThat(reservedRows).isEqualTo(1);
        } finally {
            pool.shutdownNow();
        }
    }

    @Test
    void atomicTokenVersionIncrementPreventsLostUpdatesAndStaleUserSaveNeverOverwrites() throws Exception {
        User user = userRepository.saveAndFlush(User.builder()
                .email("tv-it-" + System.nanoTime() + "@qros.test")
                .fullName("Token Version IT")
                .password("$2a$10$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HZWzG3YB1tlRy.fqvM/BG")
                .role(UserRole.STAFF)
                .status(UserStatus.ACTIVE)
                .build());

        User staleSnapshot = userRepository.findById(user.getId()).orElseThrow();
        assertThat(staleSnapshot.getTokenVersion()).isZero();

        // 1. Two concurrent atomic increments MUST advance token_version by exactly +2.
        java.util.concurrent.ExecutorService pool = java.util.concurrent.Executors.newFixedThreadPool(2);
        java.util.concurrent.CountDownLatch ready = new java.util.concurrent.CountDownLatch(2);
        java.util.concurrent.CountDownLatch start = new java.util.concurrent.CountDownLatch(1);
        try {
            java.util.concurrent.Callable<Long> incTask = () -> {
                ready.countDown();
                start.await();
                return transactionTemplate.execute(status ->
                        userRepository.incrementTokenVersionAndGet(user.getId()).orElseThrow());
            };
            java.util.concurrent.Future<Long> f1 = pool.submit(incTask);
            java.util.concurrent.Future<Long> f2 = pool.submit(incTask);
            ready.await();
            start.countDown();

            assertThat(List.of(f1.get(), f2.get())).containsExactlyInAnyOrder(1L, 2L);
            assertThat(userTokenVersionLookup.findTokenVersionByUserId(user.getId()))
                    .contains(2L);
        } finally {
            pool.shutdownNow();
        }

        // 2. Saving a stale User entity (loaded at tv=0) MUST NOT overwrite token_version in DB.
        staleSnapshot.setFullName("Updated Profile Name");
        userRepository.saveAndFlush(staleSnapshot);
        assertThat(userTokenVersionLookup.findTokenVersionByUserId(user.getId()))
                .contains(2L);

        // 3. Stale USER_AUTH cache snapshot cannot bypass direct DB token_version validation.
        JwtProperties localJwtProps = new JwtProperties();
        localJwtProps.setSecret(jwtProperties.getSecret());
        localJwtProps.setExpirationMs(300_000L);
        localJwtProps.setRefreshExpirationMs(3_600_000L);
        JwtService jwtService = new JwtService(localJwtProps);
        String oldToken =
                jwtService.generateAccessToken(user.getEmail(), Map.of("uid", user.getId(), "role", "STAFF", "tv", 2L));
        CachedUserPrincipal staleCached =
                new CachedUserPrincipal(user.getId(), user.getEmail(), "STAFF", true, true, null, false);
        var authCache = cacheManager.getCache(com.qros.shared.cache.CacheNames.USER_AUTH);
        if (authCache != null) {
            authCache.put(user.getEmail().toLowerCase(), staleCached);
        }

        // 4. Admin revoke-all increments DB token_version immediately -> oldToken rejected without waiting for cache.
        adminSessionRevocationService.revokeAllSessionsForUser(user.getId(), null, "127.0.0.1");
        long dbVersionAfterRevoke =
                userTokenVersionLookup.findTokenVersionByUserId(user.getId()).orElseThrow();
        assertThat(dbVersionAfterRevoke).isEqualTo(3L);
        assertThat(UserAccountValidator.isFreshForPasswordVersion(
                        oldToken, staleCached, jwtService, dbVersionAfterRevoke))
                .isFalse();
    }

    @Test
    void flywayV134AddsMissingUserFkIndexesOnPostgres16() {
        List<String> expectedIndexes = List.of(
                "idx_order_status_history_changed_by",
                "idx_order_item_status_history_changed_by",
                "idx_table_sessions_created_by_user_id",
                "idx_table_session_tables_joined_by_user_id",
                "idx_table_service_requests_claimed_by_user_id",
                "idx_table_service_requests_resolved_by_user_id");
        Integer indexCount = jdbcTemplate.queryForObject("""
                SELECT COUNT(*) FROM pg_indexes
                WHERE schemaname = 'public'
                  AND indexname IN (
                      'idx_order_status_history_changed_by',
                      'idx_order_item_status_history_changed_by',
                      'idx_table_sessions_created_by_user_id',
                      'idx_table_session_tables_joined_by_user_id',
                      'idx_table_service_requests_claimed_by_user_id',
                      'idx_table_service_requests_resolved_by_user_id'
                  )
                """, Integer.class);
        assertThat(indexCount)
                .as("Expected V1.34 FK indexes %s", expectedIndexes)
                .isEqualTo(6);
    }

    @Test
    void concurrentTableOrderPaymentAndKitchenUpdatesDoNotDeadlock() throws Exception {
        long suffix = System.nanoTime();
        Category category = categoryRepository.saveAndFlush(Category.builder()
                .name("IT Deadlock Cat " + suffix)
                .active(true)
                .build());
        MenuItem dish = menuItemRepository.saveAndFlush(MenuItem.builder()
                .name("IT Deadlock Dish " + suffix)
                .price(BigDecimal.valueOf(50000))
                .available(true)
                .category(category)
                .build());
        DiningTable tableA = diningTableRepository.saveAndFlush(DiningTable.builder()
                .tableNumber("DLA-" + (suffix % 10000))
                .tableCode("DL_A_" + suffix)
                .qrCodeUrl("https://qros.test/qr/dl-a-" + suffix)
                .qrCodePublicId("dl-a-" + suffix)
                .capacity(4)
                .status(TableStatus.AVAILABLE)
                .build());
        DiningTable tableB = diningTableRepository.saveAndFlush(DiningTable.builder()
                .tableNumber("DLB-" + (suffix % 10000))
                .tableCode("DL_B_" + suffix)
                .qrCodeUrl("https://qros.test/qr/dl-b-" + suffix)
                .qrCodePublicId("dl-b-" + suffix)
                .capacity(4)
                .status(TableStatus.AVAILABLE)
                .build());
        tableMergeService.merge(
                new TableMergeRequest(tableA.getId(), List.of(tableA.getId(), tableB.getId()), 4), null);

        var orderResp = orderCreationService.createStaffOrder(new StaffCreateOrderRequest(
                tableB.getId(),
                List.of(),
                List.of(
                        new OrderItemRequest(dish.getId(), 1, "item-1", List.of()),
                        new OrderItemRequest(dish.getId(), 1, "item-2", List.of())),
                null,
                OrderType.DINE_IN,
                "it-deadlock-" + suffix));
        Long orderId = orderResp.id();
        List<Long> itemIds = transactionTemplate.execute(
                status -> orderRepository.findDetailById(orderId).orElseThrow().getOrderItems().stream()
                        .map(OrderItem::getId)
                        .sorted()
                        .toList());
        assertThat(itemIds).hasSize(2);

        java.util.List<Throwable> unexpectedErrors = new java.util.concurrent.CopyOnWriteArrayList<>();
        java.util.concurrent.ExecutorService pool = java.util.concurrent.Executors.newFixedThreadPool(4);
        java.util.concurrent.CountDownLatch ready = new java.util.concurrent.CountDownLatch(4);
        java.util.concurrent.CountDownLatch start = new java.util.concurrent.CountDownLatch(1);
        try {
            List<java.util.concurrent.Future<?>> futures = List.of(
                    pool.submit(() -> runConcurrencyTask(
                            ready,
                            start,
                            unexpectedErrors,
                            () -> orderItemWorkflowService.updateItemStatus(
                                    itemIds.get(0), OrderItemStatus.COOKING, null))),
                    pool.submit(() -> runConcurrencyTask(
                            ready,
                            start,
                            unexpectedErrors,
                            () -> orderItemWorkflowService.updateItemStatus(
                                    itemIds.get(1), OrderItemStatus.FINISHED, null))),
                    pool.submit(() -> runConcurrencyTask(
                            ready,
                            start,
                            unexpectedErrors,
                            () -> orderStatusService.updateStatus(orderId, OrderStatus.SERVING))),
                    pool.submit(() -> runConcurrencyTask(
                            ready,
                            start,
                            unexpectedErrors,
                            () -> paymentPersistenceService.settleCash(
                                    new PaymentCreateRequest(
                                            orderId,
                                            PaymentMethod.CASH,
                                            null,
                                            "it-dl-cash-" + suffix,
                                            BigDecimal.valueOf(200000),
                                            null,
                                            true),
                                    null))));
            ready.await();
            start.countDown();
            for (java.util.concurrent.Future<?> future : futures) {
                future.get();
            }
        } finally {
            pool.shutdownNow();
        }

        // BusinessException rejections are expected under races; SQL deadlocks (40P01) are never allowed.
        for (Throwable err : unexpectedErrors) {
            if (err instanceof BusinessException) {
                continue;
            }
            String msg = err.toString();
            assertThat(msg)
                    .as("Unexpected non-business failure under concurrent locking: %s", msg)
                    .doesNotContainIgnoringCase("deadlock")
                    .doesNotContain("40P01");
            throw new AssertionError("Unexpected concurrency exception", err);
        }

        Order finalOrder = orderRepository.findById(orderId).orElseThrow();
        assertThat(finalOrder.getStatus()).isNotNull();
    }

    @Test
    void flywayV135IndexesExplainPlansMicrosecondCursorParitySoftDeleteAndSearchEdgeCases() {
        List<String> expectedIndexes = List.of(
                "idx_orders_cursor_created_id",
                "idx_orders_cursor_status_created_id",
                "idx_orders_cursor_type_created_id",
                "idx_stock_movements_cursor_created_id",
                "idx_stock_movements_cursor_inv_created_id",
                "idx_stock_movements_cursor_type_created_id",
                "idx_security_audit_logs_cursor_created_id",
                "idx_security_audit_logs_cursor_event_created_id",
                "idx_security_audit_logs_actor_email_trgm",
                "idx_order_reporting_fact_cursor_payment_id",
                "idx_order_reporting_fact_created_at_type_status");
        Integer count = jdbcTemplate.queryForObject("""
                SELECT COUNT(*) FROM pg_indexes
                WHERE schemaname = 'public'
                  AND indexname IN (
                      'idx_orders_cursor_created_id',
                      'idx_orders_cursor_status_created_id',
                      'idx_orders_cursor_type_created_id',
                      'idx_stock_movements_cursor_created_id',
                      'idx_stock_movements_cursor_inv_created_id',
                      'idx_stock_movements_cursor_type_created_id',
                      'idx_security_audit_logs_cursor_created_id',
                      'idx_security_audit_logs_cursor_event_created_id',
                      'idx_security_audit_logs_actor_email_trgm',
                      'idx_order_reporting_fact_cursor_payment_id',
                      'idx_order_reporting_fact_created_at_type_status'
                  )
                """, Integer.class);
        assertThat(count).as("Expected V1.35 indexes %s", expectedIndexes).isEqualTo(11);

        // 1. Seed accented table + distinct order statuses + microsecond tie-breakers + soft-deleted order
        long suffix = System.nanoTime();
        DiningTable yardTable = diningTableRepository.saveAndFlush(DiningTable.builder()
                .tableNumber("S\u00e2n " + (suffix % 100))
                .tableCode("YARD_" + suffix)
                .qrCodeUrl("https://qros.test/qr/yard-" + suffix)
                .qrCodePublicId("yard-" + suffix)
                .capacity(4)
                .status(TableStatus.AVAILABLE)
                .build());
        DiningTable yardTable2 = diningTableRepository.saveAndFlush(DiningTable.builder()
                .tableNumber("S\u00e2n B" + (suffix % 100))
                .tableCode("YARD2_" + suffix)
                .qrCodeUrl("https://qros.test/qr/yard2-" + suffix)
                .qrCodePublicId("yard2-" + suffix)
                .capacity(4)
                .status(TableStatus.AVAILABLE)
                .build());
        DiningTable yardTable3 = diningTableRepository.saveAndFlush(DiningTable.builder()
                .tableNumber("S\u00e2n C" + (suffix % 100))
                .tableCode("YARD3_" + suffix)
                .qrCodeUrl("https://qros.test/qr/yard3-" + suffix)
                .qrCodePublicId("yard3-" + suffix)
                .capacity(4)
                .status(TableStatus.AVAILABLE)
                .build());

        LocalDate baseDay = LocalDate.of(2025, 3, 10);
        LocalDateTime tiedTs = baseDay.atTime(14, 0, 0, 123_456_000);
        LocalDateTime oneMicroEarlier = baseDay.atTime(14, 0, 0, 123_455_000);

        Order oCompleted1 = orderRepository.saveAndFlush(Order.builder()
                .orderType(OrderType.DINE_IN)
                .table(yardTable)
                .status(OrderStatus.COMPLETED)
                .paymentStatus(PaymentStatus.PAID)
                .finalAmount(BigDecimal.valueOf(100_000))
                .businessDate(baseDay)
                .paymentTime(tiedTs)
                .build());
        Order oCompleted2 = orderRepository.saveAndFlush(Order.builder()
                .orderType(OrderType.TAKEAWAY)
                .status(OrderStatus.COMPLETED)
                .paymentStatus(PaymentStatus.PAID)
                .finalAmount(BigDecimal.valueOf(150_000))
                .businessDate(baseDay)
                .paymentTime(oneMicroEarlier)
                .build());
        Order oAwaiting = orderRepository.saveAndFlush(Order.builder()
                .orderType(OrderType.DINE_IN)
                .table(yardTable)
                .status(OrderStatus.AWAITING_PAYMENT)
                .paymentStatus(PaymentStatus.PENDING)
                .finalAmount(BigDecimal.valueOf(70_000))
                .businessDate(baseDay)
                .build());
        Order oPending = orderRepository.saveAndFlush(Order.builder()
                .orderType(OrderType.TAKEAWAY)
                .status(OrderStatus.PENDING)
                .paymentStatus(PaymentStatus.PENDING)
                .finalAmount(BigDecimal.valueOf(40_000))
                .businessDate(baseDay)
                .build());
        Order oServing = orderRepository.saveAndFlush(Order.builder()
                .orderType(OrderType.DINE_IN)
                .table(yardTable2)
                .status(OrderStatus.SERVING)
                .paymentStatus(PaymentStatus.PENDING)
                .finalAmount(BigDecimal.valueOf(50_000))
                .businessDate(baseDay)
                .build());
        Order oCancelled = orderRepository.saveAndFlush(Order.builder()
                .orderType(OrderType.DINE_IN)
                .table(yardTable)
                .status(OrderStatus.CANCELLED)
                .paymentStatus(PaymentStatus.CANCELLED)
                .finalAmount(BigDecimal.valueOf(30_000))
                .businessDate(baseDay)
                .build());
        Order oDeleted = orderRepository.saveAndFlush(Order.builder()
                .orderType(OrderType.DINE_IN)
                .table(yardTable)
                .status(OrderStatus.COMPLETED)
                .paymentStatus(PaymentStatus.PAID)
                .finalAmount(BigDecimal.valueOf(999_000))
                .businessDate(baseDay)
                .paymentTime(tiedTs.plusSeconds(10))
                .build());

        // Set exact microsecond created_at values via SQL (BaseEntity Auditing overwrites created_at on insert)
        jdbcTemplate.update(
                "UPDATE orders SET created_at = ? WHERE id IN (?, ?, ?)",
                java.sql.Timestamp.valueOf(tiedTs),
                oCompleted1.getId(),
                oCompleted2.getId(),
                oAwaiting.getId());
        jdbcTemplate.update(
                "UPDATE orders SET created_at = ? WHERE id IN (?, ?, ?, ?)",
                java.sql.Timestamp.valueOf(oneMicroEarlier),
                oPending.getId(),
                oServing.getId(),
                oCancelled.getId(),
                oDeleted.getId());
        // Soft-delete oDeleted and verify trigger removes it from order_reporting_fact
        jdbcTemplate.update("UPDATE orders SET is_deleted = true WHERE id = ?", oDeleted.getId());
        Integer deletedFactCount = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM order_reporting_fact WHERE order_id = ?", Integer.class, oDeleted.getId());
        assertThat(deletedFactCount).isZero();

        // 2. Walk cursor pages (size=2) with live insert at head between page 1 and page 2 -> 0 dupes, 0 gaps
        var p1 = orderQueryService.getOrderHistoryCursor(null, baseDay, baseDay, null, null, null, null, null, 2);
        assertThat(p1.hasNext()).isTrue();
        assertThat(p1.content()).hasSize(2);

        Order liveInserted = orderRepository.saveAndFlush(Order.builder()
                .orderType(OrderType.DINE_IN)
                .table(yardTable3)
                .status(OrderStatus.PENDING)
                .paymentStatus(PaymentStatus.PENDING)
                .finalAmount(BigDecimal.valueOf(25_000))
                .businessDate(baseDay)
                .build());
        jdbcTemplate.update(
                "UPDATE orders SET created_at = ? WHERE id = ?",
                java.sql.Timestamp.valueOf(tiedTs.plusMinutes(5)),
                liveInserted.getId());

        List<Long> walkedIds = new java.util.ArrayList<>();
        p1.content().forEach(o -> walkedIds.add(o.id()));
        String nextCursor = p1.nextCursor();
        while (nextCursor != null) {
            var next = orderQueryService.getOrderHistoryCursor(
                    null, baseDay, baseDay, null, null, null, null, nextCursor, 2);
            next.content().forEach(o -> walkedIds.add(o.id()));
            nextCursor = next.hasNext() ? next.nextCursor() : null;
        }
        assertThat(walkedIds)
                .hasSize(6)
                .doesNotHaveDuplicates()
                .doesNotContain(oDeleted.getId(), liveInserted.getId())
                .containsExactlyInAnyOrder(
                        oCompleted1.getId(),
                        oCompleted2.getId(),
                        oAwaiting.getId(),
                        oPending.getId(),
                        oServing.getId(),
                        oCancelled.getId());

        // 3. 100% parity between /orders/history/cursor and /orders/summary (including liveInserted & status chip
        // independence)
        var summaryAll = analyticsService.getOrderAnalytics(null, baseDay, baseDay, null, null, null, null);
        assertThat(summaryAll.allCount()).isEqualTo(7L);
        assertThat(summaryAll.completedCount()).isEqualTo(2L);
        assertThat(summaryAll.completedRevenue()).isEqualByComparingTo("250000.00");
        assertThat(summaryAll.awaitingCount()).isEqualTo(1L);
        assertThat(summaryAll.awaitingAmount()).isEqualByComparingTo("70000.00");
        assertThat(summaryAll.preparingCount()).isEqualTo(3L);
        assertThat(summaryAll.cancelledCount()).isEqualTo(1L);
        assertThat(summaryAll.allCount())
                .isEqualTo(summaryAll.completedCount()
                        + summaryAll.awaitingCount()
                        + summaryAll.preparingCount()
                        + summaryAll.cancelledCount());

        var summaryFiltered = analyticsService.getOrderAnalytics("COMPLETED", baseDay, baseDay, null, null, null, null);
        assertThat(summaryFiltered.totalOrders()).isEqualTo(2L);
        assertThat(summaryFiltered.totalRevenue()).isEqualByComparingTo("250000.00");
        assertThat(summaryFiltered.allCount()).isEqualTo(7L);
        assertThat(summaryFiltered.preparingCount()).isEqualTo(3L);

        // 4. Accented table search ("sân"), LIKE wildcards, takeaway keyword, and overflow numbers
        var accented =
                orderQueryService.getOrderHistoryCursor(null, baseDay, baseDay, null, null, null, "s\u00e2n", null, 25);
        assertThat(accented.content()).hasSize(5);

        var wildcard =
                orderQueryService.getOrderHistoryCursor(null, baseDay, baseDay, null, null, null, "100%_\\", null, 25);
        assertThat(wildcard.content()).isEmpty();

        var overflowHash = orderQueryService.getOrderHistoryCursor(
                null, baseDay, baseDay, null, null, null, "#99999999999999999999999999", null, 25);
        assertThat(overflowHash.content()).isEmpty();

        var overflowDigits = orderQueryService.getOrderHistoryCursor(
                null, baseDay, baseDay, null, null, null, "99999999999999999999999999", null, 25);
        assertThat(overflowDigits.content()).isEmpty();

        var takeaway =
                orderQueryService.getOrderHistoryCursor(null, baseDay, baseDay, null, null, null, "mang ve", null, 25);
        assertThat(takeaway.content())
                .extracting(com.qros.modules.order.dto.response.OrderResponse::id)
                .containsExactlyInAnyOrder(oCompleted2.getId(), oPending.getId());

        // 5. Security audit log LIKE wildcard escaping
        securityAuditLogService.record(new com.qros.shared.event.DomainEvents.SecurityAuditEvent(
                "LOGIN_FAILED", "WARN", null, "user_pct%@qros.test", "STAFF", "127.0.0.1", "AUTH", "1", "test"));
        securityAuditLogService.record(new com.qros.shared.event.DomainEvents.SecurityAuditEvent(
                "LOGIN_FAILED", "WARN", null, "userXpctY@qros.test", "STAFF", "127.0.0.1", "AUTH", "2", "test"));
        var escapedAudit = securityAuditLogService.searchCursor("LOGIN_FAILED", null, "user_pct%", null, 25);
        assertThat(escapedAudit.content())
                .extracting(com.qros.modules.auth.dto.response.SecurityAuditLogResponse::actorEmail)
                .containsExactly("user_pct%@qros.test");

        // 6. Seed >= 320 rows and verify PostgreSQL 16 EXPLAIN plans with ANALYZE + SET LOCAL enable_seqscan = off
        InventoryItem inv = inventoryItemRepository.saveAndFlush(InventoryItem.builder()
                .name("Explain Inv " + suffix)
                .unit("kg")
                .quantityOnHand(new BigDecimal("500.000"))
                .reservedQuantity(BigDecimal.ZERO)
                .lowStockThreshold(new BigDecimal("1.000"))
                .unitCost(new BigDecimal("10000"))
                .active(true)
                .build());
        jdbcTemplate.execute("""
                INSERT INTO orders (status, subtotal_amount, discount_amount, applied_promotion_percent,
                    service_charge_percent_snapshot, service_charge_amount, tax_percent_snapshot, tax_amount,
                    final_amount, paid_amount, business_date, order_type, payment_status, created_at, payment_time, is_deleted, version)
                SELECT 'COMPLETED', 50000, 0, 0, 0, 0, 0, 0, 50000, 50000,
                       DATE '2025-02-01' + ((g - 1) / 30), 'TAKEAWAY', 'PAID',
                       TIMESTAMP '2025-02-01 07:55:00' + (((g - 1) / 30) * INTERVAL '1 day') + ((((g - 1) % 30) / 5) * INTERVAL '10 minutes'),
                       TIMESTAMP '2025-02-01 08:00:00' + (((g - 1) / 30) * INTERVAL '1 day') + ((((g - 1) % 30) / 5) * INTERVAL '10 minutes'),
                       false, 0
                FROM generate_series(1, 600) AS g
                """);
        jdbcTemplate.update("""
                INSERT INTO stock_movements (inventory_item_id, type, quantity, quantity_before, quantity_after, created_at, is_deleted)
                SELECT ?, 'STOCK_IN', 1.000, 0.000, 1.000,
                       TIMESTAMP '2025-02-01 08:00:00' + (g * INTERVAL '1 minute'), false
                FROM generate_series(1, 320) AS g
                """, inv.getId());
        jdbcTemplate.execute("""
                INSERT INTO security_audit_logs (event_type, severity, actor_email, created_at)
                SELECT CASE WHEN g % 2 = 0 THEN 'LOGIN_SUCCESS' ELSE 'LOGIN_FAILED' END,
                       'INFO',
                       'actor' || g || '@qros.test',
                       TIMESTAMP '2025-02-01 08:00:00' + (g * INTERVAL '1 minute')
                FROM generate_series(1, 2000) AS g
                """);
        jdbcTemplate.execute("VACUUM ANALYZE order_reporting_fact");
        jdbcTemplate.execute("VACUUM ANALYZE security_audit_logs");
        jdbcTemplate.execute("ANALYZE orders");
        jdbcTemplate.execute("ANALYZE stock_movements");

        transactionTemplate.executeWithoutResult(tx -> {
            jdbcTemplate.execute("SET LOCAL enable_seqscan = off");

            String ordersPlan = explain("""
                    EXPLAIN (FORMAT TEXT)
                    SELECT id, created_at FROM orders
                    WHERE is_deleted = false AND (created_at, id) < (TIMESTAMP '2025-02-10 12:00:00', 999999)
                    ORDER BY created_at DESC, id DESC LIMIT 26
                    """);
            assertThat(ordersPlan).contains("idx_orders_cursor_created_id").doesNotContain("Sort ");

            String movementsPlan = explain("""
                    EXPLAIN (FORMAT TEXT)
                    SELECT id, created_at FROM stock_movements
                    WHERE is_deleted = false AND (created_at, id) < (TIMESTAMP '2025-02-10 12:00:00', 999999)
                    ORDER BY created_at DESC, id DESC LIMIT 21
                    """);
            assertThat(movementsPlan)
                    .contains("idx_stock_movements_cursor_created_id")
                    .doesNotContain("Sort ");

            String auditEventPlan = explain("""
                    EXPLAIN (FORMAT TEXT)
                    SELECT * FROM security_audit_logs
                    WHERE event_type = 'LOGIN_FAILED' AND (created_at, id) < (TIMESTAMP '2025-02-10 12:00:00', 999999)
                    ORDER BY created_at DESC, id DESC LIMIT 26
                    """);
            assertThat(auditEventPlan)
                    .contains("idx_security_audit_logs_cursor_event_created_id")
                    .doesNotContain("Sort ");

            String factFirstPagePlan = explain("""
                    EXPLAIN (FORMAT TEXT)
                    SELECT order_id, payment_time FROM order_reporting_fact
                    WHERE status = 'COMPLETED' AND payment_status = 'PAID' AND payment_time IS NOT NULL
                      AND business_date >= DATE '2025-02-01' AND business_date < DATE '2025-02-15'
                      AND payment_time >= TIMESTAMP '2025-02-01 00:00:00' AND payment_time < TIMESTAMP '2025-02-15 00:00:00'
                    ORDER BY payment_time DESC, order_id DESC LIMIT 21
                    """);
            assertThat(factFirstPagePlan)
                    .contains("idx_order_reporting_fact_cursor_payment_id")
                    .doesNotContain("Sort ");

            String factCursorPlan = explain("""
                    EXPLAIN (FORMAT TEXT)
                    SELECT order_id, payment_time FROM order_reporting_fact
                    WHERE status = 'COMPLETED' AND payment_status = 'PAID' AND payment_time IS NOT NULL
                      AND business_date >= DATE '2025-02-01' AND business_date < DATE '2025-02-15'
                      AND payment_time >= TIMESTAMP '2025-02-01 00:00:00' AND payment_time < TIMESTAMP '2025-02-15 00:00:00'
                      AND (payment_time, order_id) < (TIMESTAMP '2025-02-12 12:00:00', 999999)
                    ORDER BY payment_time DESC, order_id DESC LIMIT 21
                    """);
            assertThat(factCursorPlan)
                    .contains("idx_order_reporting_fact_cursor_payment_id")
                    .doesNotContain("Sort ");

            String auditEmailGinPlan = explain("""
                    EXPLAIN (FORMAT TEXT)
                    SELECT * FROM security_audit_logs
                    WHERE actor_email IS NOT NULL
                      AND LOWER(actor_email) LIKE '%actor1999%' ESCAPE '\\'
                    ORDER BY created_at DESC, id DESC LIMIT 26
                    """);
            assertThat(auditEmailGinPlan)
                    .contains("Bitmap Index Scan")
                    .contains("idx_security_audit_logs_actor_email_trgm");
        });
    }

    @Test
    void flywayV135CreatesTrgmIndexWhenExtensionMissingOrInExternalSchema() {
        List<String> expectedIndexes = List.of(
                "idx_orders_cursor_created_id",
                "idx_orders_cursor_status_created_id",
                "idx_orders_cursor_type_created_id",
                "idx_stock_movements_cursor_created_id",
                "idx_stock_movements_cursor_inv_created_id",
                "idx_stock_movements_cursor_type_created_id",
                "idx_security_audit_logs_cursor_created_id",
                "idx_security_audit_logs_cursor_event_created_id",
                "idx_security_audit_logs_actor_email_trgm",
                "idx_order_reporting_fact_cursor_payment_id",
                "idx_order_reporting_fact_created_at_type_status");

        verifyV135MigrationOnTempDb("qros_it_v135_no_trgm", false, expectedIndexes);
        verifyV135MigrationOnTempDb("qros_it_v135_ext_trgm", true, expectedIndexes);
    }

    private void verifyV135MigrationOnTempDb(String dbName, boolean externalTrgmSchema, List<String> expectedIndexes) {
        String baseUrl = POSTGRES.getJdbcUrl();
        String tempUrl = baseUrl.replaceFirst("/" + POSTGRES.getDatabaseName() + "(?=\\?|$)", "/" + dbName);
        jdbcTemplate.execute("DROP DATABASE IF EXISTS " + dbName + " WITH (FORCE)");
        jdbcTemplate.execute("CREATE DATABASE " + dbName);
        try {
            DriverManagerDataSource tempDataSource =
                    new DriverManagerDataSource(tempUrl, POSTGRES.getUsername(), POSTGRES.getPassword());
            JdbcTemplate tempJdbc = new JdbcTemplate(tempDataSource);

            if (externalTrgmSchema) {
                tempJdbc.execute("CREATE SCHEMA extensions");
                tempJdbc.execute("CREATE EXTENSION pg_trgm WITH SCHEMA extensions");
            }

            tempJdbc.execute("""
                    CREATE TABLE public.orders (
                        id BIGINT PRIMARY KEY,
                        created_at TIMESTAMP NOT NULL,
                        is_deleted BOOLEAN NOT NULL DEFAULT false,
                        status VARCHAR(32) NOT NULL,
                        order_type VARCHAR(32) NOT NULL
                    )
                    """);
            tempJdbc.execute("""
                    CREATE TABLE public.stock_movements (
                        id BIGINT PRIMARY KEY,
                        created_at TIMESTAMP NOT NULL,
                        is_deleted BOOLEAN NOT NULL DEFAULT false,
                        inventory_item_id BIGINT NOT NULL,
                        type VARCHAR(32) NOT NULL
                    )
                    """);
            tempJdbc.execute("""
                    CREATE TABLE public.security_audit_logs (
                        id BIGSERIAL PRIMARY KEY,
                        event_type VARCHAR(64) NOT NULL,
                        actor_email VARCHAR(254),
                        created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
                    )
                    """);
            tempJdbc.execute("""
                    CREATE TABLE public.order_reporting_fact (
                        order_id BIGINT PRIMARY KEY,
                        business_date DATE NOT NULL,
                        payment_time TIMESTAMP,
                        created_at TIMESTAMP NOT NULL,
                        order_type VARCHAR(32) NOT NULL,
                        status VARCHAR(32) NOT NULL,
                        payment_status VARCHAR(32) NOT NULL
                    )
                    """);

            Flyway.configure()
                    .dataSource(tempDataSource)
                    .defaultSchema("public")
                    .locations("classpath:db/migration")
                    .baselineOnMigrate(true)
                    .baselineVersion("1.34")
                    .load()
                    .migrate();

            String trgmSchema = tempJdbc.queryForObject("""
                    SELECT n.nspname
                    FROM pg_catalog.pg_extension e
                    JOIN pg_catalog.pg_namespace n ON n.oid = e.extnamespace
                    WHERE e.extname = 'pg_trgm'
                    """, String.class);
            if (externalTrgmSchema) {
                assertThat(trgmSchema).isEqualTo("extensions");
            } else {
                assertThat(trgmSchema).isNotBlank();
            }

            List<String> foundIndexes = tempJdbc.queryForList("""
                    SELECT indexname
                    FROM pg_indexes
                    WHERE schemaname = 'public'
                    """, String.class);
            assertThat(foundIndexes).as("Expected V1.35 indexes on %s", dbName).containsAll(expectedIndexes);
        } finally {
            jdbcTemplate.execute("DROP DATABASE IF EXISTS " + dbName + " WITH (FORCE)");
        }
    }

    private String explain(String sql) {
        return String.join("\n", jdbcTemplate.queryForList(sql, String.class));
    }

    private void runConcurrencyTask(
            java.util.concurrent.CountDownLatch ready,
            java.util.concurrent.CountDownLatch start,
            java.util.List<Throwable> errors,
            Runnable task) {
        ready.countDown();
        try {
            start.await();
            task.run();
        } catch (Throwable ex) {
            errors.add(ex);
        }
    }
}
