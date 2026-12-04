package com.qros.core.config;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.LocalTime;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class JacksonConfigTest {

    private final JsonMapper mapper = JsonMapper.builder()
            .addModule(JacksonConfig.createWireFormatModule())
            .build();

    private record SampleWireDto(LocalDateTime createdAt, Instant timestamp, LocalTime openingTime) {}

    @Test
    void serializesTimestampsWithHoChiMinhOffsetAndLocalTimeAsHoursMinutes() {
        SampleWireDto dto = new SampleWireDto(
                LocalDateTime.of(2026, 12, 2, 17, 30, 15),
                Instant.parse("2026-12-02T10:30:15Z"),
                LocalTime.of(8, 5, 30));

        String json = mapper.writeValueAsString(dto);

        assertThat(json).contains("\"createdAt\":\"2026-12-02T17:30:15+07:00\"");
        assertThat(json).contains("\"timestamp\":\"2026-12-02T17:30:15+07:00\"");
        assertThat(json).contains("\"openingTime\":\"08:05\"");
    }

    @Test
    void deserializesOffsetBareLocalAndLegacyTimeStringsSymmetrically() {
        String payloadWithOffsets =
                "{\"createdAt\":\"2026-12-02T10:30:15Z\",\"timestamp\":\"2026-12-02T17:30:15+07:00\",\"openingTime\":\"08:05:30\"}";
        SampleWireDto parsedOffset = mapper.readValue(payloadWithOffsets, SampleWireDto.class);
        assertThat(parsedOffset.createdAt()).isEqualTo(LocalDateTime.of(2026, 12, 2, 17, 30, 15));
        assertThat(parsedOffset.timestamp()).isEqualTo(Instant.parse("2026-12-02T10:30:15Z"));
        assertThat(parsedOffset.openingTime()).isEqualTo(LocalTime.of(8, 5, 30));

        String payloadBareLocal =
                "{\"createdAt\":\"2026-12-02T17:30:00\",\"timestamp\":\"2026-12-02T10:30:00Z\",\"openingTime\":\"8:05\"}";
        SampleWireDto parsedBare = mapper.readValue(payloadBareLocal, SampleWireDto.class);
        assertThat(parsedBare.createdAt()).isEqualTo(LocalDateTime.of(2026, 12, 2, 17, 30, 0));
        assertThat(parsedBare.openingTime()).isEqualTo(LocalTime.of(8, 5));
    }
}
