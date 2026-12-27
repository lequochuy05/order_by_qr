ALTER TABLE system_settings
    ADD COLUMN IF NOT EXISTS show_weather_widget BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS weather_location_name VARCHAR(100),
    ADD COLUMN IF NOT EXISTS weather_latitude NUMERIC(9, 6),
    ADD COLUMN IF NOT EXISTS weather_longitude NUMERIC(9, 6);
