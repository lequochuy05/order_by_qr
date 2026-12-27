# Stage 1: Build ứng dụng với Maven
FROM maven:3.9.16-eclipse-temurin-25-alpine@sha256:781f1da87cd3d142e66e47cc149c4582a652fb7f574648206d1e956170c0dc90 AS builder
WORKDIR /app

# Dùng mirror chính thức của Google cho Maven Central để tránh lỗi 429 Too Many Requests từ repo.maven.apache.org trên IP build dùng chung (Render)
RUN mkdir -p /root/.m2 && printf '%s\n' \
    '<settings xmlns="http://maven.apache.org/SETTINGS/1.0.0">' \
    '  <mirrors>' \
    '    <mirror>' \
    '      <id>google-maven-central</id>' \
    '      <name>GCS Maven Central mirror</name>' \
    '      <url>https://maven-central.storage-download.googleapis.com/maven2</url>' \
    '      <mirrorOf>central</mirrorOf>' \
    '    </mirror>' \
    '  </mirrors>' \
    '</settings>' > /root/.m2/settings.xml

# Chỉ copy file cấu hình để cache toàn bộ dependencies, plugins và annotation processors
# (dependency:go-offline không tự tải annotationProcessorPaths như mapstruct/lombok-mapstruct-binding)
COPY backend/pom.xml ./backend/
RUN mkdir -p backend/src/main/java && \
    printf 'public class _Warmup {}\n' > backend/src/main/java/_Warmup.java && \
    mvn -f backend/pom.xml dependency:go-offline compile \
        -DskipTests -Dspotless.check.skip=true \
        -Daether.connector.basic.threads=4 \
        -Daether.transport.http.retryHandler.count=5 \
        -B && \
    rm -rf backend/src backend/target

# Copy mã nguồn và build jar hoàn toàn offline từ cache layer phía trên
COPY backend/src ./backend/src
RUN mvn -f backend/pom.xml clean package -Dmaven.test.skip=true -Dspotless.check.skip=true -B -o

# Giải nén jar thành các layer
RUN java -Djarmode=tools -jar backend/target/*.jar extract --layers --launcher --destination /app/extracted

# Stage 2: Runtime
FROM eclipse-temurin:25-jre-alpine@sha256:69c2a26e9894016e274c880fa542956d005b3755f84db765145185e87405bd89
WORKDIR /app

# Tối ưu: chỉ cài đặt những gì cần thiết
RUN apk add --no-cache tzdata curl && \
    addgroup -S spring && adduser -S spring -G spring

USER spring

# Copy layers từ builder
COPY --chown=spring:spring --from=builder /app/extracted/dependencies/ ./
COPY --chown=spring:spring --from=builder /app/extracted/spring-boot-loader/ ./
COPY --chown=spring:spring --from=builder /app/extracted/snapshot-dependencies/ ./
COPY --chown=spring:spring --from=builder /app/extracted/application/ .

# JVM tuning mặc định an toàn cho container 512 MiB / 0.1 vCPU (Render Free tier).
# Có thể ghi đè JAVA_OPTS bằng -XX:+UseG1GC -XX:MaxRAMPercentage=65.0 trên server >= 2 GiB RAM.
ENV TZ="Asia/Ho_Chi_Minh"
ENV JAVA_OPTS="-Duser.timezone=Asia/Ho_Chi_Minh \
    -Xms48m \
    -XX:MaxRAMPercentage=40.0 \
    -XX:MaxMetaspaceSize=192m \
    -XX:ReservedCodeCacheSize=48m \
    -XX:+UseSerialGC \
    -XX:TieredStopAtLevel=1 \
    -Xss256k \
    -XX:+ExitOnOutOfMemoryError \
    -Djava.security.egd=file:/dev/./urandom"

HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
    CMD curl -f "http://localhost:${PORT:-8080}/actuator/health/liveness" || exit 1

EXPOSE 8080
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS org.springframework.boot.loader.launch.JarLauncher"]
