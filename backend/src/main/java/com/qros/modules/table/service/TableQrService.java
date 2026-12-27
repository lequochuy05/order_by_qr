package com.qros.modules.table.service;

import com.qros.infrastructure.storage.StorageService;
import com.qros.modules.table.dto.internal.TableQrMedia;
import com.qros.shared.config.AppProperties;
import com.qros.shared.constants.ApiRoutes;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import lombok.extern.slf4j.Slf4j;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.util.UriComponentsBuilder;

/**
 * Generates signed table QR image metadata backed by the local ZXing endpoint
 * ({@code GET /api/v1/public/tables/code/{tableCode}/qr.png}) instead of uploading
 * table QR PNGs to Cloudinary. Legacy Cloudinary public IDs are still deleted on cleanup.
 */
@Slf4j
@Service
public class TableQrService {

    public static final String LOCAL_QR_PUBLIC_ID_PREFIX = "local_qr_";
    private static final int QR_WIDTH = 300;
    private static final int QR_HEIGHT = 300;

    private final QRCodeService qrCodeService;
    private final StorageService storageService;
    private final AppProperties appProperties;
    private final TableQrSecurityService tableQrSecurityService;

    public TableQrService(
            QRCodeService qrCodeService,
            StorageService storageService,
            AppProperties appProperties,
            TableQrSecurityService tableQrSecurityService) {
        this.qrCodeService = qrCodeService;
        this.storageService = storageService;
        this.appProperties = appProperties;
        this.tableQrSecurityService = tableQrSecurityService;
    }

    public TableQrMedia generate(@NonNull String tableCode) {
        try {
            // Verify encoding succeeds before persisting the table record.
            String qrContent = buildOrderingUrl(tableCode);
            qrCodeService.generateQRCodeImage(qrContent, QR_WIDTH, QR_HEIGHT);

            String imageUrl = buildQrImageUrl(tableCode);
            return new TableQrMedia(imageUrl, LOCAL_QR_PUBLIC_ID_PREFIX + tableCode);
        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            log.error("Failed to generate table QR metadata: {}", e.getMessage(), e);
            throw new BusinessException(
                    ErrorCode.TABLE_QR_GENERATION_FAILED, "System error generating table QR code", e);
        }
    }

    public byte[] renderPng(@NonNull String tableCode) {
        String qrContent = buildOrderingUrl(tableCode);
        return qrCodeService.generateQRCodeImage(qrContent, QR_WIDTH, QR_HEIGHT);
    }

    public void delete(String publicId) {
        if (!StringUtils.hasText(publicId)
                || "PENDING".equals(publicId)
                || publicId.startsWith(LOCAL_QR_PUBLIC_ID_PREFIX)) {
            return;
        }
        storageService.delete(publicId);
    }

    private String buildQrImageUrl(String tableCode) {
        String baseUrl = appProperties.getBaseUrl();
        if (!StringUtils.hasText(baseUrl)) {
            return ApiRoutes.PUBLIC + "/tables/code/" + tableCode + "/qr.png";
        }
        return UriComponentsBuilder.fromUriString(baseUrl.trim())
                .path(ApiRoutes.PUBLIC + "/tables/code/{tableCode}/qr.png")
                .buildAndExpand(tableCode)
                .toUriString();
    }

    private String buildOrderingUrl(String tableCode) {
        String signature = tableQrSecurityService.generateSignature(tableCode);
        return UriComponentsBuilder.fromUriString(appProperties.getFrontend().getBaseUrl())
                .path("/menu")
                .queryParam("tableCode", tableCode)
                .queryParam("sig", signature)
                .toUriString();
    }
}
