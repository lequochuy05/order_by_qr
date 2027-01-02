package com.qros.modules.table.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.qros.modules.table.config.TableSessionProperties;
import com.qros.modules.table.dto.request.TableSessionHeartbeatRequest;
import com.qros.modules.table.dto.response.TableSessionStartResponse;
import com.qros.modules.table.dto.response.TableSessionStateResponse;
import com.qros.modules.table.model.DiningTable;
import com.qros.modules.table.model.TableSession;
import com.qros.modules.table.model.TableSessionTable;
import com.qros.modules.table.model.TableSessionToken;
import com.qros.modules.table.model.enums.ServiceRequestStatus;
import com.qros.modules.table.model.enums.TableSessionStatus;
import com.qros.modules.table.model.enums.TableStatus;
import com.qros.modules.table.repository.DiningTableRepository;
import com.qros.modules.table.repository.TableServiceRequestRepository;
import com.qros.modules.table.repository.TableSessionRepository;
import com.qros.modules.table.repository.TableSessionTableRepository;
import com.qros.modules.table.repository.TableSessionTokenRepository;
import com.qros.shared.config.AppProperties;
import com.qros.shared.event.DomainEvents.ServiceRequestChangeEvent;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import com.qros.shared.time.AppTime;
import com.qros.shared.transaction.TransactionSideEffectService;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InOrder;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.cache.CacheManager;
import org.springframework.context.ApplicationEventPublisher;

@ExtendWith(MockitoExtension.class)
class TableSessionServiceTest {

    @Mock
    DiningTableRepository tableRepository;

    @Mock
    TableSessionRepository sessionRepository;

    @Mock
    TableSessionTableRepository membershipRepository;

    @Mock
    TableSessionTokenRepository tokenRepository;

    @Mock
    CacheManager cacheManager;

    @Mock
    ApplicationEventPublisher eventPublisher;

    @Mock
    TableActiveOrderChecker activeOrderChecker;

    @Mock
    TransactionSideEffectService sideEffects;

    private TableSessionService tableSessionService;

    @BeforeEach
    void setUp() {
        tableSessionService = new TableSessionService(
                tableRepository,
                sessionRepository,
                membershipRepository,
                tokenRepository,
                cacheManager,
                eventPublisher,
                activeOrderChecker,
                new TableSessionProperties(),
                sideEffects);
    }

    private TableSessionTable membership(TableSession session, DiningTable table) {
        return TableSessionTable.builder()
                .id(300L)
                .session(session)
                .table(table)
                .primaryTable(true)
                .joinedAt(AppTime.now())
                .build();
    }

    @Test
    void startPublicSessionCreatesOpenSessionAndClientToken() {
        DiningTable table = DiningTable.builder()
                .id(5L)
                .tableNumber("05")
                .tableCode("BAN_05")
                .status(TableStatus.AVAILABLE)
                .capacity(4)
                .build();

        when(tableRepository.findByTableCodeForUpdate("BAN_05")).thenReturn(Optional.of(table));
        when(membershipRepository.findActiveOpenMembershipByTableId(5L, TableSessionStatus.OPEN))
                .thenReturn(Optional.empty());
        when(sessionRepository.save(any(TableSession.class))).thenAnswer(invocation -> {
            TableSession session = invocation.getArgument(0);
            session.setId(100L);
            return session;
        });
        when(membershipRepository.findActiveBySessionId(100L)).thenReturn(List.of(membership(null, table)));
        when(tokenRepository.save(any(TableSessionToken.class))).thenAnswer(invocation -> invocation.getArgument(0));

        TableSessionStartResponse response = tableSessionService.startPublicSession("BAN_05");

        assertThat(response.sessionId()).isEqualTo(100L);
        assertThat(response.sessionToken()).isNotBlank();
        assertThat(response.sessionStatus()).isEqualTo("OPEN");
        assertThat(response.canOrder()).isTrue();
        assertThat(table.getStatus()).isEqualTo(TableStatus.OCCUPIED);

        verify(tokenRepository).save(any(TableSessionToken.class));
        verify(tableRepository).save(table);
        verify(activeOrderChecker).attachActiveOrdersToSession(eq(List.of(5L)), any(TableSession.class));
    }

    @Test
    void startPublicSessionDelegatesStaffOrderAttachment() {
        DiningTable table = DiningTable.builder()
                .id(5L)
                .tableNumber("05")
                .tableCode("BAN_05")
                .status(TableStatus.OCCUPIED)
                .capacity(4)
                .build();

        when(tableRepository.findByTableCodeForUpdate("BAN_05")).thenReturn(Optional.of(table));
        when(membershipRepository.findActiveOpenMembershipByTableId(5L, TableSessionStatus.OPEN))
                .thenReturn(Optional.empty());
        when(sessionRepository.save(any(TableSession.class))).thenAnswer(invocation -> {
            TableSession session = invocation.getArgument(0);
            session.setId(100L);
            return session;
        });
        when(membershipRepository.findActiveBySessionId(100L)).thenReturn(List.of(membership(null, table)));
        when(tokenRepository.save(any(TableSessionToken.class))).thenAnswer(invocation -> invocation.getArgument(0));

        tableSessionService.startPublicSession("BAN_05");

        verify(activeOrderChecker).attachActiveOrdersToSession(eq(List.of(5L)), any(TableSession.class));
    }

    @Test
    void requireOpenSessionForReadValidatesWithoutWriteLockOrTouch() {
        DiningTable table = DiningTable.builder()
                .id(5L)
                .tableNumber("05")
                .tableCode("BAN_05")
                .status(TableStatus.OCCUPIED)
                .capacity(4)
                .build();
        TableSession session = TableSession.builder()
                .id(100L)
                .table(table)
                .status(TableSessionStatus.OPEN)
                .build();
        TableSessionToken token = TableSessionToken.builder()
                .id(200L)
                .session(session)
                .tokenHash("HASHED")
                .issuedAt(AppTime.now())
                .lastSeenAt(AppTime.now())
                .build();

        when(tokenRepository.findFirstByTokenHashAndRevokedAtIsNull(anyString()))
                .thenReturn(Optional.of(token));
        when(membershipRepository.existsActiveBySessionIdAndTableCode(100L, "BAN_05"))
                .thenReturn(true);
        when(membershipRepository.findActiveBySessionId(100L)).thenReturn(List.of(membership(session, table)));

        TableSession result = tableSessionService.requireOpenSessionForRead("BAN_05", "SESSION");

        assertThat(result).isSameAs(session);
        verify(sessionRepository, never()).findByIdForUpdate(any());
        verify(sessionRepository, never()).save(any(TableSession.class));
        verify(tokenRepository, never()).save(any(TableSessionToken.class));
    }

    @Test
    void requireSessionForReadAllowsClosedSessionWithoutWriteLockOrTouch() {
        DiningTable table = DiningTable.builder()
                .id(5L)
                .tableNumber("05")
                .tableCode("BAN_05")
                .status(TableStatus.AVAILABLE)
                .capacity(4)
                .build();
        TableSession session = TableSession.builder()
                .id(100L)
                .table(table)
                .status(TableSessionStatus.CLOSED)
                .build();
        TableSessionToken token = TableSessionToken.builder()
                .id(200L)
                .session(session)
                .tokenHash("HASHED")
                .issuedAt(AppTime.now())
                .lastSeenAt(AppTime.now())
                .build();

        when(tokenRepository.findFirstByTokenHashAndRevokedAtIsNull(anyString()))
                .thenReturn(Optional.of(token));
        when(membershipRepository.existsActiveBySessionIdAndTableCode(100L, "BAN_05"))
                .thenReturn(true);

        TableSession result = tableSessionService.requireSessionForRead("BAN_05", "SESSION");

        assertThat(result).isSameAs(session);
        verify(sessionRepository, never()).findByIdForUpdate(any());
        verify(sessionRepository, never()).save(any(TableSession.class));
        verify(tokenRepository, never()).save(any(TableSessionToken.class));
    }

    @Test
    void heartbeatTouchesOpenSessionWithBulkUpdate() {
        DiningTable table = DiningTable.builder()
                .id(5L)
                .tableNumber("05")
                .tableCode("BAN_05")
                .status(TableStatus.OCCUPIED)
                .capacity(4)
                .build();
        TableSession session = TableSession.builder()
                .id(100L)
                .table(table)
                .status(TableSessionStatus.OPEN)
                .build();
        TableSessionToken token = TableSessionToken.builder()
                .id(200L)
                .session(session)
                .tokenHash("HASHED")
                .issuedAt(AppTime.now())
                .build();

        when(tokenRepository.findFirstByTokenHashAndRevokedAtIsNull(anyString()))
                .thenReturn(Optional.of(token));
        when(membershipRepository.findActiveBySessionId(100L)).thenReturn(List.of(membership(session, table)));

        tableSessionService.heartbeat(new TableSessionHeartbeatRequest("SESSION"));

        verify(tokenRepository).save(token);
        verify(sessionRepository).touchOpenSessionActivity(eq(100L), any());
        verify(sessionRepository, never()).save(any(TableSession.class));
    }

    @Test
    void heartbeatRejectsClosedSessionInsteadOfSilentlySucceeding() {
        DiningTable table = DiningTable.builder()
                .id(5L)
                .tableCode("BAN_05")
                .status(TableStatus.AVAILABLE)
                .build();
        TableSession session = TableSession.builder()
                .id(100L)
                .table(table)
                .status(TableSessionStatus.CLOSED)
                .build();
        TableSessionToken token = TableSessionToken.builder()
                .session(session)
                .tokenHash("HASHED")
                .issuedAt(AppTime.now())
                .lastSeenAt(AppTime.now())
                .build();
        when(tokenRepository.findFirstByTokenHashAndRevokedAtIsNull(anyString()))
                .thenReturn(Optional.of(token));

        assertThatThrownBy(() -> tableSessionService.heartbeat(new TableSessionHeartbeatRequest("SESSION")))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        exception -> assertThat(exception.getErrorCode()).isEqualTo(ErrorCode.TABLE_SESSION_EXPIRED));
    }

    @Test
    void heartbeatSkipsWriteWhenTokenWasSeenRecently() {
        DiningTable table = DiningTable.builder()
                .id(5L)
                .tableCode("BAN_05")
                .status(TableStatus.OCCUPIED)
                .build();
        TableSession session = TableSession.builder()
                .id(100L)
                .table(table)
                .status(TableSessionStatus.OPEN)
                .build();
        TableSessionToken token = TableSessionToken.builder()
                .session(session)
                .tokenHash("HASHED")
                .issuedAt(AppTime.now())
                .lastSeenAt(AppTime.now())
                .build();
        when(tokenRepository.findFirstByTokenHashAndRevokedAtIsNull(anyString()))
                .thenReturn(Optional.of(token));
        when(membershipRepository.findActiveBySessionId(100L)).thenReturn(List.of(membership(session, table)));

        tableSessionService.heartbeat(new TableSessionHeartbeatRequest("SESSION"));

        verify(tokenRepository, never()).save(token);
        verify(sessionRepository, never()).touchOpenSessionActivity(any(), any());
    }

    @Test
    void expiredTokenIsRejected() {
        DiningTable table = DiningTable.builder()
                .id(5L)
                .tableCode("BAN_05")
                .status(TableStatus.OCCUPIED)
                .build();
        TableSession session = TableSession.builder()
                .id(100L)
                .table(table)
                .status(TableSessionStatus.OPEN)
                .build();
        TableSessionToken token = TableSessionToken.builder()
                .session(session)
                .tokenHash("HASHED")
                .issuedAt(AppTime.now().minusHours(3))
                .lastSeenAt(AppTime.now().minusHours(3))
                .build();
        when(tokenRepository.findFirstByTokenHashAndRevokedAtIsNull(anyString()))
                .thenReturn(Optional.of(token));

        assertThatThrownBy(() -> tableSessionService.requireOpenSessionForRead("BAN_05", "SESSION"))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        exception -> assertThat(exception.getErrorCode()).isEqualTo(ErrorCode.TABLE_SESSION_EXPIRED));
    }

    @Test
    void closeSessionRevokesTokensAndReleasesUnusedTable() {
        DiningTable table = DiningTable.builder()
                .id(5L)
                .tableCode("BAN_05")
                .status(TableStatus.OCCUPIED)
                .build();
        TableSession session = TableSession.builder()
                .id(100L)
                .table(table)
                .status(TableSessionStatus.OPEN)
                .build();
        when(sessionRepository.findByIdForUpdate(100L)).thenReturn(Optional.of(session));
        when(membershipRepository.findActiveTableIdsBySessionId(100L)).thenReturn(List.of(5L));
        when(tableRepository.findAllByIdInForUpdate(List.of(5L))).thenReturn(List.of(table));
        when(membershipRepository.findActiveBySessionIdForUpdate(100L)).thenReturn(List.of(membership(session, table)));
        when(activeOrderChecker.hasActiveOrders(5L)).thenReturn(false);

        tableSessionService.closeSession(100L, TableSessionStatus.CLOSED, "Order settled");

        assertThat(session.getStatus()).isEqualTo(TableSessionStatus.CLOSED);
        assertThat(table.getStatus()).isEqualTo(TableStatus.AVAILABLE);
        verify(tokenRepository).revokeActiveTokensBySessionId(eq(100L), any());
        verify(tableRepository).saveAll(List.of(table));

        InOrder lockOrder = inOrder(membershipRepository, tableRepository, sessionRepository);
        lockOrder.verify(membershipRepository).findActiveTableIdsBySessionId(100L);
        lockOrder.verify(tableRepository).findAllByIdInForUpdate(List.of(5L));
        lockOrder.verify(sessionRepository).findByIdForUpdate(100L);
        lockOrder.verify(membershipRepository).findActiveBySessionIdForUpdate(100L);
    }

    @Test
    void issuingNinthTokenRevokesOldestActiveToken() {
        DiningTable table = DiningTable.builder()
                .id(5L)
                .tableNumber("05")
                .tableCode("BAN_05")
                .status(TableStatus.OCCUPIED)
                .capacity(4)
                .build();
        TableSession session = TableSession.builder()
                .id(100L)
                .table(table)
                .status(TableSessionStatus.OPEN)
                .build();
        List<TableSessionToken> activeTokens = new ArrayList<>();
        for (long id = 1; id <= 8; id++) {
            activeTokens.add(TableSessionToken.builder()
                    .id(id)
                    .session(session)
                    .tokenHash("HASHED_" + id)
                    .issuedAt(AppTime.now().minusMinutes(9 - id))
                    .lastSeenAt(AppTime.now())
                    .build());
        }
        when(tableRepository.findByTableCodeForUpdate("BAN_05")).thenReturn(Optional.of(table));
        when(membershipRepository.findActiveOpenMembershipByTableId(5L, TableSessionStatus.OPEN))
                .thenReturn(Optional.of(membership(session, table)));
        when(sessionRepository.findByIdForUpdate(100L)).thenReturn(Optional.of(session));
        when(membershipRepository.findActiveBySessionId(100L)).thenReturn(List.of(membership(session, table)));
        when(tokenRepository.findActiveBySessionIdForUpdate(100L)).thenReturn(activeTokens);

        tableSessionService.startPublicSession("BAN_05");

        assertThat(activeTokens.getFirst().getRevokedAt()).isNotNull();
        verify(tokenRepository).saveAll(any());
        verify(tokenRepository).save(any(TableSessionToken.class));
    }

    @Test
    void requestPaymentValidatesActiveOrderBeforeUpdatingTableStatus() {
        DiningTable table = DiningTable.builder()
                .id(5L)
                .tableCode("BAN_05")
                .status(TableStatus.OCCUPIED)
                .build();
        TableSession session = TableSession.builder()
                .id(100L)
                .table(table)
                .status(TableSessionStatus.OPEN)
                .build();
        TableSessionToken token = TableSessionToken.builder()
                .id(200L)
                .session(session)
                .tokenHash("HASHED")
                .issuedAt(AppTime.now())
                .lastSeenAt(AppTime.now())
                .build();

        when(tokenRepository.findFirstByTokenHashAndRevokedAtIsNull(anyString()))
                .thenReturn(Optional.of(token));
        when(sessionRepository.findByIdForUpdate(100L)).thenReturn(Optional.of(session));
        when(membershipRepository.findActiveBySessionId(100L)).thenReturn(List.of(membership(session, table)));
        when(membershipRepository.existsActiveBySessionIdAndTableCode(100L, "BAN_05"))
                .thenReturn(true);
        org.mockito.Mockito.doThrow(new BusinessException(ErrorCode.ORDER_HAS_UNFINISHED_ITEMS))
                .when(activeOrderChecker)
                .validateAndPrepareSessionForPaymentRequest(100L);

        assertThatThrownBy(() -> tableSessionService.requestPayment("BAN_05", "SESSION"))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.ORDER_HAS_UNFINISHED_ITEMS));

        assertThat(table.getStatus()).isEqualTo(TableStatus.OCCUPIED);
        verify(tableRepository, never()).saveAll(any());
    }

    @Test
    void closeSessionAutoClosesOpenServiceRequestsAndPublishesEvent() {
        TableServiceRequestRepository serviceRequestRepository =
                org.mockito.Mockito.mock(TableServiceRequestRepository.class);
        TableSessionService serviceWithRequests = new TableSessionService(
                tableRepository,
                sessionRepository,
                membershipRepository,
                tokenRepository,
                cacheManager,
                eventPublisher,
                activeOrderChecker,
                new TableSessionProperties(),
                sideEffects,
                null,
                serviceRequestRepository);

        DiningTable table = DiningTable.builder()
                .id(5L)
                .tableCode("BAN_05")
                .status(TableStatus.OCCUPIED)
                .build();
        TableSession session = TableSession.builder()
                .id(100L)
                .table(table)
                .status(TableSessionStatus.OPEN)
                .build();
        when(sessionRepository.findByIdForUpdate(100L)).thenReturn(Optional.of(session));
        when(membershipRepository.findActiveTableIdsBySessionId(100L)).thenReturn(List.of(5L));
        when(tableRepository.findAllByIdInForUpdate(List.of(5L))).thenReturn(List.of(table));
        when(membershipRepository.findActiveBySessionIdForUpdate(100L)).thenReturn(List.of(membership(session, table)));
        when(activeOrderChecker.hasActiveOrders(5L)).thenReturn(false);
        when(serviceRequestRepository.closeOpenRequestsBySessionId(
                        eq(100L),
                        eq(ServiceRequestStatus.CANCELLED),
                        any(),
                        eq("SYSTEM"),
                        eq("Table session closed"),
                        any()))
                .thenReturn(2);

        serviceWithRequests.closeSession(100L, TableSessionStatus.CLOSED, "Order settled");

        verify(serviceRequestRepository)
                .closeOpenRequestsBySessionId(
                        eq(100L),
                        eq(ServiceRequestStatus.CANCELLED),
                        any(),
                        eq("SYSTEM"),
                        eq("Table session closed"),
                        any());
        verify(eventPublisher).publishEvent(new ServiceRequestChangeEvent("AUTO_CLOSED", null, 5L));
    }

    @Test
    void getPublicStateMarksQrValidWhenSignatureMatches() {
        AppProperties properties = new AppProperties();
        properties.getSecurity().setQrSecret("test-qr-signing-secret-0123456789");
        TableQrSecurityService qrSecurityService = new TableQrSecurityService(properties);
        TableSessionService service = new TableSessionService(
                tableRepository,
                sessionRepository,
                membershipRepository,
                tokenRepository,
                cacheManager,
                eventPublisher,
                activeOrderChecker,
                new TableSessionProperties(),
                sideEffects,
                qrSecurityService,
                null);

        DiningTable table = DiningTable.builder()
                .id(10L)
                .tableCode("TB-B02")
                .tableNumber("B02")
                .status(TableStatus.AVAILABLE)
                .build();
        when(tableRepository.findByTableCode("TB-B02")).thenReturn(Optional.of(table));
        when(membershipRepository.findActiveOpenMembershipByTableId(10L, TableSessionStatus.OPEN))
                .thenReturn(Optional.empty());

        String validSig = qrSecurityService.generateSignature("TB-B02");
        TableSessionStateResponse state = service.getPublicState("TB-B02", validSig);

        assertThat(state.qrValid()).isTrue();
        assertThat(state.canStartSession()).isTrue();
        assertThat(state.canOrder()).isFalse();
    }

    @Test
    void getPublicStateMarksQrInvalidAndBlocksStartWhenSignatureTampered() {
        AppProperties properties = new AppProperties();
        properties.getSecurity().setQrSecret("test-qr-signing-secret-0123456789");
        TableQrSecurityService qrSecurityService = new TableQrSecurityService(properties);
        TableSessionService service = new TableSessionService(
                tableRepository,
                sessionRepository,
                membershipRepository,
                tokenRepository,
                cacheManager,
                eventPublisher,
                activeOrderChecker,
                new TableSessionProperties(),
                sideEffects,
                qrSecurityService,
                null);

        DiningTable table = DiningTable.builder()
                .id(11L)
                .tableCode("TB-B02")
                .tableNumber("B02")
                .status(TableStatus.OCCUPIED)
                .build();
        TableSession session = TableSession.builder()
                .id(200L)
                .table(table)
                .status(TableSessionStatus.OPEN)
                .build();
        when(tableRepository.findByTableCode("TB-B02")).thenReturn(Optional.of(table));
        when(membershipRepository.findActiveOpenMembershipByTableId(11L, TableSessionStatus.OPEN))
                .thenReturn(Optional.of(membership(session, table)));

        TableSessionStateResponse state = service.getPublicState("TB-B02", "0".repeat(64));

        assertThat(state.qrValid()).isFalse();
        assertThat(state.canStartSession()).isFalse();
        assertThat(state.canOrder()).isFalse();
    }

    @Test
    void getPublicStateBlocksOrderingWhenTableInactive() {
        AppProperties properties = new AppProperties();
        properties.getSecurity().setQrSecret("test-qr-signing-secret-0123456789");
        TableQrSecurityService qrSecurityService = new TableQrSecurityService(properties);
        TableSessionService service = new TableSessionService(
                tableRepository,
                sessionRepository,
                membershipRepository,
                tokenRepository,
                cacheManager,
                eventPublisher,
                activeOrderChecker,
                new TableSessionProperties(),
                sideEffects,
                qrSecurityService,
                null);

        DiningTable table = DiningTable.builder()
                .id(12L)
                .tableCode("TB-B03")
                .tableNumber("B03")
                .status(TableStatus.INACTIVE)
                .build();
        when(tableRepository.findByTableCode("TB-B03")).thenReturn(Optional.of(table));
        when(membershipRepository.findActiveOpenMembershipByTableId(12L, TableSessionStatus.OPEN))
                .thenReturn(Optional.empty());

        String validSig = qrSecurityService.generateSignature("TB-B03");
        TableSessionStateResponse state = service.getPublicState("TB-B03", validSig);

        assertThat(state.qrValid()).isTrue();
        assertThat(state.canStartSession()).isFalse();
        assertThat(state.canOrder()).isFalse();
    }

    @Test
    void requireOpenSessionLocksTablesBeforeSession() {
        DiningTable tableA = DiningTable.builder()
                .id(3L)
                .tableNumber("03")
                .tableCode("BAN_03")
                .status(TableStatus.OCCUPIED)
                .build();
        DiningTable tableB = DiningTable.builder()
                .id(7L)
                .tableNumber("07")
                .tableCode("BAN_07")
                .status(TableStatus.OCCUPIED)
                .build();
        TableSession session = TableSession.builder()
                .id(150L)
                .table(tableA)
                .status(TableSessionStatus.OPEN)
                .build();
        TableSessionToken token = TableSessionToken.builder()
                .id(250L)
                .session(session)
                .tokenHash("HASHED")
                .issuedAt(AppTime.now())
                .lastSeenAt(AppTime.now())
                .build();

        when(tokenRepository.findFirstByTokenHashAndRevokedAtIsNull(anyString()))
                .thenReturn(Optional.of(token));
        when(membershipRepository.findActiveTableIdsBySessionId(150L)).thenReturn(List.of(3L, 7L));
        when(tableRepository.findAllByIdInForUpdate(List.of(3L, 7L))).thenReturn(List.of(tableA, tableB));
        when(sessionRepository.findByIdForUpdate(150L)).thenReturn(Optional.of(session));
        when(membershipRepository.findActiveBySessionId(150L))
                .thenReturn(List.of(membership(session, tableA), membership(session, tableB)));

        TableSession result = tableSessionService.requireOpenSession("SESSION");

        assertThat(result).isSameAs(session);
        InOrder lockOrder = inOrder(membershipRepository, tableRepository, sessionRepository);
        lockOrder.verify(membershipRepository).findActiveTableIdsBySessionId(150L);
        lockOrder.verify(tableRepository).findAllByIdInForUpdate(List.of(3L, 7L));
        lockOrder.verify(sessionRepository).findByIdForUpdate(150L);
    }

    @Test
    void lockTablesAndSessionsForOrdersLocksSortedTablesBeforeSortedSessions() {
        when(membershipRepository.findActiveTableIdsBySessionId(10L)).thenReturn(List.of(9L, 2L));
        when(membershipRepository.findActiveTableIdsBySessionId(20L)).thenReturn(List.of(5L));

        tableSessionService.lockTablesAndSessionsForOrders(List.of(20L, 10L), List.of(4L));

        InOrder lockOrder = inOrder(tableRepository, sessionRepository);
        lockOrder.verify(tableRepository).findAllByIdInForUpdate(List.of(2L, 4L, 5L, 9L));
        lockOrder.verify(sessionRepository).findAllByIdInForUpdate(List.of(10L, 20L));
    }
}
