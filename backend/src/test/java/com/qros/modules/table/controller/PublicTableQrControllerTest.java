package com.qros.modules.table.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.qros.modules.table.model.DiningTable;
import com.qros.modules.table.repository.DiningTableRepository;
import com.qros.modules.table.service.TableQrService;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

class PublicTableQrControllerTest {

    @Test
    void returnsPngBytesWithCanonicalTableCodeAndCacheHeader() {
        DiningTableRepository repository = mock(DiningTableRepository.class);
        TableQrService tableQrService = mock(TableQrService.class);
        DiningTable table = new DiningTable();
        table.setTableCode("T01");
        byte[] png = new byte[] {(byte) 137, 80, 78, 71};

        when(repository.findByTableCode("T01")).thenReturn(Optional.of(table));
        when(tableQrService.renderPng("T01")).thenReturn(png);

        PublicTableQrController controller = new PublicTableQrController(repository, tableQrService);
        ResponseEntity<byte[]> response = controller.getTableQrPng("T01");

        assertThat(response.getStatusCode().value()).isEqualTo(200);
        assertThat(response.getHeaders().getContentType()).isEqualTo(MediaType.IMAGE_PNG);
        assertThat(response.getHeaders().getCacheControl())
                .contains("max-age=3600")
                .contains("public");
        assertThat(response.getBody()).isEqualTo(png);
    }

    @Test
    void throwsTableCodeInvalidWhenTableDoesNotExist() {
        DiningTableRepository repository = mock(DiningTableRepository.class);
        TableQrService tableQrService = mock(TableQrService.class);
        when(repository.findByTableCode("NOPE")).thenReturn(Optional.empty());

        PublicTableQrController controller = new PublicTableQrController(repository, tableQrService);
        assertThatThrownBy(() -> controller.getTableQrPng("NOPE"))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.TABLE_CODE_INVALID));
    }
}
