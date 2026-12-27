package com.qros.modules.table.controller;

import com.qros.modules.table.repository.DiningTableRepository;
import com.qros.modules.table.service.TableQrService;
import com.qros.shared.constants.ApiRoutes;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import java.time.Duration;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.lang.NonNull;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Serves signed table QR PNG images rendered in-memory via ZXing without depending on Cloudinary.
 */
@RestController
@RequestMapping(ApiRoutes.PUBLIC)
@RequiredArgsConstructor
public class PublicTableQrController {

    private static final CacheControl QR_CACHE_CONTROL =
            CacheControl.maxAge(Duration.ofHours(1)).cachePublic();

    private final DiningTableRepository tableRepository;
    private final TableQrService tableQrService;

    @GetMapping(value = "/tables/code/{tableCode}/qr.png", produces = MediaType.IMAGE_PNG_VALUE)
    public ResponseEntity<byte[]> getTableQrPng(@PathVariable @NonNull String tableCode) {
        String canonicalCode = tableRepository
                .findByTableCode(tableCode)
                .map(table -> table.getTableCode())
                .orElseThrow(() -> new BusinessException(ErrorCode.TABLE_CODE_INVALID));
        byte[] pngBytes = tableQrService.renderPng(canonicalCode);
        return ResponseEntity.ok()
                .contentType(MediaType.IMAGE_PNG)
                .cacheControl(QR_CACHE_CONTROL)
                .body(pngBytes);
    }
}
