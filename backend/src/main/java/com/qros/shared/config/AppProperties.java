package com.qros.shared.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

@Getter
@Setter
@ConfigurationProperties(prefix = "app")
public class AppProperties {

    private String baseUrl;
    private Frontend frontend = new Frontend();
    private Cors cors = new Cors();
    private Security security = new Security();
    private Qr qr = new Qr();
    private Cache cache = new Cache();
    private Email email = new Email();
    private Weather weather = new Weather();

    public String getBaseUrl() {
        return baseUrl;
    }

    public void setBaseUrl(String baseUrl) {
        this.baseUrl = baseUrl;
    }

    public Frontend getFrontend() {
        return frontend;
    }

    public void setFrontend(Frontend frontend) {
        this.frontend = frontend;
    }

    public Cors getCors() {
        return cors;
    }

    public void setCors(Cors cors) {
        this.cors = cors;
    }

    public Security getSecurity() {
        return security;
    }

    public void setSecurity(Security security) {
        this.security = security;
    }

    public Qr getQr() {
        return qr;
    }

    public void setQr(Qr qr) {
        this.qr = qr;
    }

    public Cache getCache() {
        return cache;
    }

    public void setCache(Cache cache) {
        this.cache = cache;
    }

    public Email getEmail() {
        return email;
    }

    public void setEmail(Email email) {
        this.email = email;
    }

    @Getter
    @Setter
    public static class Frontend {
        private String baseUrl;

        public String getBaseUrl() {
            return baseUrl;
        }

        public void setBaseUrl(String baseUrl) {
            this.baseUrl = baseUrl;
        }
    }

    @Getter
    @Setter
    public static class Cors {
        private String allowedOrigins = "";

        public String getAllowedOrigins() {
            return allowedOrigins;
        }

        public void setAllowedOrigins(String allowedOrigins) {
            this.allowedOrigins = allowedOrigins;
        }
    }

    @Getter
    @Setter
    public static class Security {
        private boolean enableDefaultAdmin;
        private String defaultAdminEmail;
        private String defaultAdminPassword;
        private boolean trustProxyHeaders;
        private boolean trustCloudflareHeader;
        private int trustedProxyHops;
        private String originVerifyHeader = "X-Origin-Verify";
        private String originVerifySecret = "";
        private String qrSecret;
        private String totpEncryptionKey = "";

        public boolean isEnableDefaultAdmin() {
            return enableDefaultAdmin;
        }

        public void setEnableDefaultAdmin(boolean enableDefaultAdmin) {
            this.enableDefaultAdmin = enableDefaultAdmin;
        }

        public String getDefaultAdminEmail() {
            return defaultAdminEmail;
        }

        public void setDefaultAdminEmail(String defaultAdminEmail) {
            this.defaultAdminEmail = defaultAdminEmail;
        }

        public String getDefaultAdminPassword() {
            return defaultAdminPassword;
        }

        public void setDefaultAdminPassword(String defaultAdminPassword) {
            this.defaultAdminPassword = defaultAdminPassword;
        }

        public boolean isTrustProxyHeaders() {
            return trustProxyHeaders;
        }

        public void setTrustProxyHeaders(boolean trustProxyHeaders) {
            this.trustProxyHeaders = trustProxyHeaders;
        }

        public boolean isTrustCloudflareHeader() {
            return trustCloudflareHeader;
        }

        public void setTrustCloudflareHeader(boolean trustCloudflareHeader) {
            this.trustCloudflareHeader = trustCloudflareHeader;
        }

        public int getTrustedProxyHops() {
            return trustedProxyHops;
        }

        public void setTrustedProxyHops(int trustedProxyHops) {
            this.trustedProxyHops = trustedProxyHops;
        }

        public String getOriginVerifyHeader() {
            return originVerifyHeader;
        }

        public void setOriginVerifyHeader(String originVerifyHeader) {
            this.originVerifyHeader = originVerifyHeader;
        }

        public String getOriginVerifySecret() {
            return originVerifySecret;
        }

        public void setOriginVerifySecret(String originVerifySecret) {
            this.originVerifySecret = originVerifySecret;
        }

        public String getQrSecret() {
            return qrSecret;
        }

        public void setQrSecret(String qrSecret) {
            this.qrSecret = qrSecret;
        }

        public String getTotpEncryptionKey() {
            return totpEncryptionKey;
        }

        public void setTotpEncryptionKey(String totpEncryptionKey) {
            this.totpEncryptionKey = totpEncryptionKey;
        }
    }

    @Getter
    @Setter
    public static class Qr {
        private String secret;

        public String getSecret() {
            return secret;
        }

        public void setSecret(String secret) {
            this.secret = secret;
        }
    }

    @Getter
    @Setter
    public static class Cache {
        private String prefix = "qros:v4:";

        public String getPrefix() {
            return prefix;
        }

        public void setPrefix(String prefix) {
            this.prefix = prefix;
        }
    }

    @Getter
    @Setter
    public static class Email {
        private String fromName = "QROS";
        private String brandName = "QROS";
        private String copyright = "2026 QROS";
        private String brevoApiKey;
        private boolean smtpFallbackEnabled = true;

        public String getBrevoApiKey() {
            return brevoApiKey;
        }

        public void setBrevoApiKey(String brevoApiKey) {
            this.brevoApiKey = brevoApiKey;
        }

        public boolean isSmtpFallbackEnabled() {
            return smtpFallbackEnabled;
        }

        public void setSmtpFallbackEnabled(boolean smtpFallbackEnabled) {
            this.smtpFallbackEnabled = smtpFallbackEnabled;
        }

        public String getFromName() {
            return fromName;
        }

        public void setFromName(String fromName) {
            this.fromName = fromName;
        }

        public String getBrandName() {
            return brandName;
        }

        public void setBrandName(String brandName) {
            this.brandName = brandName;
        }

        public String getCopyright() {
            return copyright;
        }

        public void setCopyright(String copyright) {
            this.copyright = copyright;
        }
    }

    @Getter
    @Setter
    public static class Weather {
        private boolean enabled = true;
        private int cacheMinutes = 30;
        private String apiBaseUrl = "https://api.open-meteo.com/v1/forecast";
        private String fallbackApiBaseUrl = "https://api.met.no/weatherapi/locationforecast/2.0/compact";
        private String userAgent = "QROS/1.0 (https://app.wqros.app)";
        private String geocodeBaseUrl = "https://photon.komoot.io/api/";
        private String geocodeFallbackBaseUrl = "https://geocoding-api.open-meteo.com/v1/search";

        public boolean isEnabled() {
            return enabled;
        }

        public void setEnabled(boolean enabled) {
            this.enabled = enabled;
        }

        public int getCacheMinutes() {
            return cacheMinutes;
        }

        public void setCacheMinutes(int cacheMinutes) {
            this.cacheMinutes = cacheMinutes;
        }

        public String getApiBaseUrl() {
            return apiBaseUrl;
        }

        public void setApiBaseUrl(String apiBaseUrl) {
            this.apiBaseUrl = apiBaseUrl;
        }

        public String getFallbackApiBaseUrl() {
            return fallbackApiBaseUrl;
        }

        public void setFallbackApiBaseUrl(String fallbackApiBaseUrl) {
            this.fallbackApiBaseUrl = fallbackApiBaseUrl;
        }

        public String getUserAgent() {
            return userAgent;
        }

        public void setUserAgent(String userAgent) {
            this.userAgent = userAgent;
        }

        public String getGeocodeBaseUrl() {
            return geocodeBaseUrl;
        }

        public void setGeocodeBaseUrl(String geocodeBaseUrl) {
            this.geocodeBaseUrl = geocodeBaseUrl;
        }

        public String getGeocodeFallbackBaseUrl() {
            return geocodeFallbackBaseUrl;
        }

        public void setGeocodeFallbackBaseUrl(String geocodeFallbackBaseUrl) {
            this.geocodeFallbackBaseUrl = geocodeFallbackBaseUrl;
        }
    }
}
