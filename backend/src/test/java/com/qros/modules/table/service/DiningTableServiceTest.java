package com.qros.modules.table.service;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.qros.modules.table.dto.request.UpdateTableStatusRequest;
import com.qros.modules.table.mapper.DiningTableMapper;
import com.qros.modules.table.model.DiningTable;
import com.qros.modules.table.model.enums.TableSessionStatus;
import com.qros.modules.table.model.enums.TableStatus;
import com.qros.modules.table.repository.DiningTableRepository;
import com.qros.modules.table.repository.TableSessionRepository;
import com.qros.modules.table.repository.TableSessionTableRepository;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import com.qros.shared.transaction.TransactionSideEffectService;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.context.ApplicationEventPublisher;

class DiningTableServiceTest {

    private DiningTableRepository tableRepository;
    private TableSessionRepository sessionRepository;
    private TableActiveOrderChecker activeOrderChecker;
    private TableQrService tableQrService;
    private DiningTableService tableService;

    @BeforeEach
    void setUp() {
        tableRepository = mock(DiningTableRepository.class);
        sessionRepository = mock(TableSessionRepository.class);
        activeOrderChecker = mock(TableActiveOrderChecker.class);
        tableQrService = mock(TableQrService.class);
        tableService = new DiningTableService(
                tableRepository,
                mock(TableCodeGenerator.class),
                tableQrService,
                mock(DiningTableMapper.class),
                mock(ApplicationEventPublisher.class),
                mock(TransactionSideEffectService.class),
                sessionRepository,
                mock(TableSessionTableRepository.class),
                activeOrderChecker);
    }

    @Test
    void deleteRejectsTableWithOpenSession() {
        DiningTable table = table(TableStatus.OCCUPIED);
        when(tableRepository.findByIdForUpdate(5L)).thenReturn(Optional.of(table));
        when(sessionRepository.existsByTableIdAndStatus(5L, TableSessionStatus.OPEN))
                .thenReturn(true);

        assertThatThrownBy(() -> tableService.delete(5L))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        exception -> org.assertj.core.api.Assertions.assertThat(exception.getErrorCode())
                                .isEqualTo(ErrorCode.TABLE_IN_USE));

        verify(tableRepository, never()).delete(table);
    }

    @Test
    void statusCannotBecomeAvailableWhileActiveOrderExists() {
        DiningTable table = table(TableStatus.WAITING_FOR_PAYMENT);
        when(tableRepository.findByIdForUpdate(5L)).thenReturn(Optional.of(table));
        when(activeOrderChecker.hasActiveOrders(5L)).thenReturn(true);

        assertThatThrownBy(() -> tableService.updateStatus(5L, new UpdateTableStatusRequest(TableStatus.AVAILABLE)))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        exception -> org.assertj.core.api.Assertions.assertThat(exception.getErrorCode())
                                .isEqualTo(ErrorCode.TABLE_IN_USE));

        verify(tableRepository, never()).save(table);
    }

    @Test
    void waitingForPaymentRequiresActiveOrder() {
        DiningTable table = table(TableStatus.OCCUPIED);
        when(tableRepository.findByIdForUpdate(5L)).thenReturn(Optional.of(table));

        assertThatThrownBy(() ->
                        tableService.updateStatus(5L, new UpdateTableStatusRequest(TableStatus.WAITING_FOR_PAYMENT)))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        exception -> org.assertj.core.api.Assertions.assertThat(exception.getErrorCode())
                                .isEqualTo(ErrorCode.TABLE_STATUS_TRANSITION_INVALID));
    }

    @Test
    void waitingForPaymentRejectsWhenKitchenStillHasUnfinishedItems() {
        DiningTable table = table(TableStatus.OCCUPIED);
        when(tableRepository.findByIdForUpdate(5L)).thenReturn(Optional.of(table));
        when(activeOrderChecker.hasActiveOrders(5L)).thenReturn(true);
        when(activeOrderChecker.hasUnfinishedItems(5L)).thenReturn(true);

        assertThatThrownBy(() ->
                        tableService.updateStatus(5L, new UpdateTableStatusRequest(TableStatus.WAITING_FOR_PAYMENT)))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        exception -> org.assertj.core.api.Assertions.assertThat(exception.getErrorCode())
                                .isEqualTo(ErrorCode.ORDER_HAS_UNFINISHED_ITEMS));

        verify(tableRepository, never()).save(table);
    }

    @Test
    void regenerateQrRejectsTableWithOpenSession() {
        DiningTable table = table(TableStatus.OCCUPIED);
        when(tableRepository.findById(5L)).thenReturn(Optional.of(table));
        when(sessionRepository.existsByTableIdAndStatus(5L, TableSessionStatus.OPEN))
                .thenReturn(true);

        assertThatThrownBy(() -> tableService.regenerateQrCode(5L))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        exception -> org.assertj.core.api.Assertions.assertThat(exception.getErrorCode())
                                .isEqualTo(ErrorCode.TABLE_IN_USE));

        verify(tableQrService, never()).generate(org.mockito.ArgumentMatchers.anyString());
    }

    @Test
    @SuppressWarnings("unchecked")
    void updateStatusEnforcesPlanLimitWhenReactivatingInactiveTable() {
        com.qros.shared.subscription.SubscriptionEntitlementPort entitlementPort =
                mock(com.qros.shared.subscription.SubscriptionEntitlementPort.class);
        org.springframework.beans.factory.ObjectProvider<com.qros.shared.subscription.SubscriptionEntitlementPort>
                provider = mock(org.springframework.beans.factory.ObjectProvider.class);
        when(provider.getIfAvailable()).thenReturn(entitlementPort);

        DiningTableService quotaAwareService = new DiningTableService(
                tableRepository,
                mock(TableCodeGenerator.class),
                tableQrService,
                mock(DiningTableMapper.class),
                mock(ApplicationEventPublisher.class),
                mock(TransactionSideEffectService.class),
                sessionRepository,
                mock(TableSessionTableRepository.class),
                activeOrderChecker,
                com.qros.shared.transaction.TransactionExecutor.direct(),
                provider);

        DiningTable inactiveTable = table(TableStatus.INACTIVE);
        when(tableRepository.findByIdForUpdate(5L)).thenReturn(Optional.of(inactiveTable));
        when(tableRepository.countByStatusNot(TableStatus.INACTIVE)).thenReturn(10L);
        org.mockito.Mockito.doAnswer(invocation -> {
                    java.util.function.LongSupplier counter = invocation.getArgument(0);
                    if (counter.getAsLong() >= 10L) {
                        throw new BusinessException(ErrorCode.PLAN_LIMIT_EXCEEDED);
                    }
                    return null;
                })
                .when(entitlementPort)
                .assertTableLimitNotExceeded(org.mockito.ArgumentMatchers.any(java.util.function.LongSupplier.class));

        assertThatThrownBy(
                        () -> quotaAwareService.updateStatus(5L, new UpdateTableStatusRequest(TableStatus.AVAILABLE)))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> org.assertj.core.api.Assertions.assertThat(ex.getErrorCode())
                                .isEqualTo(ErrorCode.PLAN_LIMIT_EXCEEDED));

        verify(tableRepository, never()).save(inactiveTable);
    }

    @Test
    void createAndUpdateNormalizeAreaAndReturnItInResponse() {
        DiningTableMapper realMapper = new DiningTableMapper();
        TableCodeGenerator codeGenerator = mock(TableCodeGenerator.class);
        when(codeGenerator.generate()).thenReturn("BAN_12");
        when(tableQrService.generate("BAN_12"))
                .thenReturn(
                        new com.qros.modules.table.dto.internal.TableQrMedia("https://example.com/qr12.png", "qr_12"));
        when(tableRepository.existsByTableNumberIgnoreCase("12")).thenReturn(false);
        when(tableRepository.save(org.mockito.ArgumentMatchers.any(DiningTable.class)))
                .thenAnswer(invocation -> {
                    DiningTable saved = invocation.getArgument(0);
                    saved.setId(12L);
                    return saved;
                });

        DiningTableService serviceWithMapper = new DiningTableService(
                tableRepository,
                codeGenerator,
                tableQrService,
                realMapper,
                mock(ApplicationEventPublisher.class),
                mock(TransactionSideEffectService.class),
                sessionRepository,
                mock(TableSessionTableRepository.class),
                activeOrderChecker);

        var created = serviceWithMapper.create(
                new com.qros.modules.table.dto.request.CreateDiningTableRequest(" 12 ", 4, "  Tầng 2  "));
        org.assertj.core.api.Assertions.assertThat(created.tableNumber()).isEqualTo("12");
        org.assertj.core.api.Assertions.assertThat(created.area()).isEqualTo("Tầng 2");

        DiningTable existing = table(TableStatus.AVAILABLE);
        existing.setArea("Tầng 1");
        when(tableRepository.findById(5L)).thenReturn(Optional.of(existing));
        when(tableRepository.existsByTableNumberIgnoreCaseAndIdNot("05", 5L)).thenReturn(false);

        var updated = serviceWithMapper.update(
                5L, new com.qros.modules.table.dto.request.UpdateDiningTableRequest("05", 6, "   "));
        org.assertj.core.api.Assertions.assertThat(updated.capacity()).isEqualTo(6);
        org.assertj.core.api.Assertions.assertThat(updated.area()).isNull();
    }

    private DiningTable table(TableStatus status) {
        return DiningTable.builder()
                .id(5L)
                .tableNumber("05")
                .tableCode("BAN_05")
                .qrCodeUrl("https://example.com/qr.png")
                .qrCodePublicId("qr_public_id")
                .status(status)
                .capacity(4)
                .build();
    }
}
