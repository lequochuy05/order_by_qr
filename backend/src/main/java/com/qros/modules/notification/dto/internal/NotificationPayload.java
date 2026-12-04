package com.qros.modules.notification.dto.internal;

import java.time.Instant;

public record NotificationPayload(String event, Object id, Object data, Instant timestamp) {

    public NotificationPayload(String event, Object id, Object data) {
        this(event, id, data, Instant.now());
    }

    public static NotificationPayload event(String event) {
        return new NotificationPayload(event, null, null, Instant.now());
    }

    public static NotificationPayload eventWithId(String event, Object id) {
        return new NotificationPayload(event, id, null, Instant.now());
    }

    public static NotificationPayload eventWithData(String event, Object data) {
        return new NotificationPayload(event, null, data, Instant.now());
    }

    public static NotificationPayload eventWithIdAndData(String event, Object id, Object data) {
        return new NotificationPayload(event, id, data, Instant.now());
    }
}
