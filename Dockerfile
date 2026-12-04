FROM ghcr.io/nginx/nginx-unprivileged:1.30.8-alpine-slim@sha256:bb9e3d088ffe714630d4b7bc8f76dd27dd905b24c4436819069555db5fd81e00

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html styles.css app.js catalog-data.js catalog-model.js /usr/share/nginx/html/
COPY assets/ /usr/share/nginx/html/assets/

EXPOSE 8080
