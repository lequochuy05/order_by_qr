package com.qros.core.config;

import com.qros.shared.format.DisplayFormatters;
import com.qros.shared.time.AppTime;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.TimeZone;
import org.springframework.boot.jackson.autoconfigure.JsonMapperBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import tools.jackson.core.JacksonException;
import tools.jackson.core.JsonGenerator;
import tools.jackson.core.JsonParser;
import tools.jackson.databind.DeserializationContext;
import tools.jackson.databind.SerializationContext;
import tools.jackson.databind.ValueDeserializer;
import tools.jackson.databind.ValueSerializer;
import tools.jackson.databind.module.SimpleModule;

/**
 * Global Jackson 3 wire contract configuration:
 * - LocalDateTime & Instant serialize as ISO-8601 with Asia/Ho_Chi_Minh (+07:00) offset.
 * - LocalDateTime deserializes both offset ISO strings (+07:00, Z) and bare local ISO strings.
 * - Instant deserializes both +07:00 and Z offset ISO strings.
 * - LocalTime serializes uniformly as HH:mm and accepts both HH:mm and HH:mm:ss on input.
 */
@Configuration
public class JacksonConfig {

    private static final DateTimeFormatter LEGACY_SPACE_DATE_TIME = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    @Bean
    public JsonMapperBuilderCustomizer qrosJacksonCustomizer() {
        return builder -> {
            builder.defaultTimeZone(TimeZone.getTimeZone(AppTime.ZONE));
            builder.addModule(createWireFormatModule());
        };
    }

    public static SimpleModule createWireFormatModule() {
        SimpleModule module = new SimpleModule("QrosWireFormatModule");

        module.addSerializer(LocalDateTime.class, new ValueSerializer<>() {
            @Override
            public void serialize(LocalDateTime value, JsonGenerator gen, SerializationContext ctxt)
                    throws JacksonException {
                if (value == null) {
                    gen.writeNull();
                    return;
                }
                gen.writeString(value.atZone(AppTime.ZONE).format(DateTimeFormatter.ISO_OFFSET_DATE_TIME));
            }
        });

        module.addDeserializer(LocalDateTime.class, new ValueDeserializer<>() {
            @Override
            public LocalDateTime deserialize(JsonParser p, DeserializationContext ctxt) throws JacksonException {
                String raw = p.getValueAsString();
                if (raw == null || raw.isBlank()) {
                    return null;
                }
                String trimmed = raw.trim();
                try {
                    return OffsetDateTime.parse(trimmed)
                            .atZoneSameInstant(AppTime.ZONE)
                            .toLocalDateTime();
                } catch (DateTimeParseException ignored) {
                    // Fall through to offset-less ISO local date-time
                }
                try {
                    return LocalDateTime.parse(trimmed);
                } catch (DateTimeParseException ignored) {
                    return LocalDateTime.parse(trimmed, LEGACY_SPACE_DATE_TIME);
                }
            }
        });

        module.addSerializer(Instant.class, new ValueSerializer<>() {
            @Override
            public void serialize(Instant value, JsonGenerator gen, SerializationContext ctxt) throws JacksonException {
                if (value == null) {
                    gen.writeNull();
                    return;
                }
                gen.writeString(value.atZone(AppTime.ZONE).format(DateTimeFormatter.ISO_OFFSET_DATE_TIME));
            }
        });

        module.addDeserializer(Instant.class, new ValueDeserializer<>() {
            @Override
            public Instant deserialize(JsonParser p, DeserializationContext ctxt) throws JacksonException {
                String raw = p.getValueAsString();
                if (raw == null || raw.isBlank()) {
                    return null;
                }
                return OffsetDateTime.parse(raw.trim()).toInstant();
            }
        });

        module.addSerializer(LocalTime.class, new ValueSerializer<>() {
            @Override
            public void serialize(LocalTime value, JsonGenerator gen, SerializationContext ctxt)
                    throws JacksonException {
                if (value == null) {
                    gen.writeNull();
                    return;
                }
                gen.writeString(value.format(DisplayFormatters.TIME_FORMATTER));
            }
        });

        module.addDeserializer(LocalTime.class, new ValueDeserializer<>() {
            @Override
            public LocalTime deserialize(JsonParser p, DeserializationContext ctxt) throws JacksonException {
                String raw = p.getValueAsString();
                if (raw == null || raw.isBlank()) {
                    return null;
                }
                String trimmed = raw.trim();
                if (trimmed.length() == 4 && trimmed.charAt(1) == ':') {
                    trimmed = "0" + trimmed;
                }
                return LocalTime.parse(trimmed);
            }
        });

        return module;
    }
}
