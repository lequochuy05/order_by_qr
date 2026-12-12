package com.qros.modules.order.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;

import com.qros.modules.order.dto.response.TableBoardResponse;
import com.qros.modules.table.model.DiningTable;
import com.qros.modules.table.model.enums.TableStatus;
import com.qros.modules.table.service.TableSessionResolver;
import java.util.List;
import org.junit.jupiter.api.Test;

class TableBoardAssemblerTest {

    @Test
    void assembleMapsTableAreaIntoTableItem() {
        DiningTable t1 = DiningTable.builder()
                .id(1L)
                .tableNumber("01")
                .tableCode("T01")
                .status(TableStatus.AVAILABLE)
                .capacity(4)
                .area("Sân vườn")
                .qrCodeUrl("https://example.com/1.png")
                .build();
        DiningTable t2 = DiningTable.builder()
                .id(2L)
                .tableNumber("02")
                .tableCode("T02")
                .status(TableStatus.AVAILABLE)
                .capacity(2)
                .area(null)
                .qrCodeUrl("https://example.com/2.png")
                .build();

        TableBoardResponse response =
                TableBoardAssembler.assemble(List.of(), List.of(t1, t2), List.of(), mock(TableSessionResolver.class));

        assertThat(response.tables()).hasSize(2);
        assertThat(response.tables().get(0).area()).isEqualTo("Sân vườn");
        assertThat(response.tables().get(1).area()).isNull();
    }
}
