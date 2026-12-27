package com.qros.modules.table.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.qros.infrastructure.storage.StorageService;
import com.qros.modules.table.dto.internal.TableQrMedia;
import com.qros.shared.config.AppProperties;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class TableQrServiceTest {

    private QRCodeService qrCodeService;
    private StorageService storageService;
    private TableQrSecurityService tableQrSecurityService;
    private TableQrService tableQrService;

    @BeforeEach
    void setUp() {
        qrCodeService = mock(QRCodeService.class);
        storageService = mock(StorageService.class);
        tableQrSecurityService = mock(TableQrSecurityService.class);
        AppProperties appProperties = new AppProperties();
        appProperties.setBaseUrl("https://api.wqros.app");
        appProperties.getFrontend().setBaseUrl("https://app.wqros.app");
        tableQrService = new TableQrService(qrCodeService, storageService, appProperties, tableQrSecurityService);
    }

    @Test
    void generateUsesLocalQrEndpointWithoutUploadingToCloudinary() {
        when(tableQrSecurityService.generateSignature("T01")).thenReturn("sig123");
        when(qrCodeService.generateQRCodeImage(anyString(), anyInt(), anyInt()))
                .thenReturn(new byte[] {(byte) 137, 80, 78, 71});

        TableQrMedia media = tableQrService.generate("T01");

        assertThat(media.url()).isEqualTo("https://api.wqros.app/api/v1/public/tables/code/T01/qr.png");
        assertThat(media.publicId()).isEqualTo("local_qr_T01");
        verify(qrCodeService).generateQRCodeImage("https://app.wqros.app/menu?tableCode=T01&sig=sig123", 300, 300);
        verifyNoInteractions(storageService);
    }

    @Test
    void deleteSkipsLocalAndPendingIdsAndDeletesLegacyCloudinaryIds() {
        tableQrService.delete(null);
        tableQrService.delete("");
        tableQrService.delete("PENDING");
        tableQrService.delete("local_qr_T01");
        verify(storageService, never()).delete(anyString());

        tableQrService.delete("qros/tables/legacy_abc");
        verify(storageService).delete("qros/tables/legacy_abc");
    }
}
