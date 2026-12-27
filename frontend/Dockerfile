# Stage 1: Build frontend
FROM node:22-alpine@sha256:83d923b3c7447fd998cbada9d918d67f64efc7375a104f4ce681f0e8cd496400 AS builder
WORKDIR /app

# Cache dependencies (dùng npm ci để cài đặt nhanh và chính xác hơn)
COPY package*.json ./
RUN npm ci --quiet

# Nhận các biến môi trường build-time cho Vite
ARG VITE_API_URL
ARG VITE_WS_URL
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_WS_URL=$VITE_WS_URL

# Copy source và build
COPY . .
RUN npm run build

# Stage 2: Serve với Nginx unprivileged (Runtime — non-root port 8080)
FROM nginxinc/nginx-unprivileged:stable-alpine@sha256:f5116ed4606f3eb015dd4a8e28cb9b351476dc0ad4bc6e9f93b19cec130cdf03

# Copy file cấu hình Nginx tối ưu cho SPA
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy kết quả build từ stage trước
COPY --from=builder /app/dist /usr/share/nginx/html

USER 101

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
    CMD wget -qO- http://127.0.0.1:8080/ >/dev/null || exit 1

EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]
