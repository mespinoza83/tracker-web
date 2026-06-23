#!/bin/sh
set -eu

: "${PORT:=8080}"
: "${VITE_API_URL:=https://tracking-api-production-ea56.up.railway.app/api}"

cat > /usr/share/nginx/html/config.js <<EOF
window.__APP_CONFIG__ = {
  API_URL: "${VITE_API_URL}"
};
EOF
