#!/bin/sh
set -eu
cd "$(dirname "$0")"
if [ -n "${JAVA_HOME:-}" ]; then
  PATH="$JAVA_HOME/bin:$PATH"
elif ! command -v javac >/dev/null; then
  PATH="/workspace/java21/usr/lib/jvm/java-21-openjdk-amd64/bin:$PATH"
fi

mkdir -p runtime
if [ ! -f runtime/jre.tar.gz ]; then
  curl -fsSL --retry 2 https://github.com/adoptium/temurin21-binaries/releases/download/jdk-21.0.13.1%2B2/OpenJDK21U-jre_x64_linux_hotspot_21.0.13.1_2.tar.gz -o runtime/jre.tar.gz
fi
echo '18f44fab9065217f3ba61d0eef8a7b5f3c3713aa7293001b0d4ac10ede3850f0  runtime/jre.tar.gz' | sha256sum -c -
split -b 4M -d runtime/jre.tar.gz runtime/jre.part-
javac --release 21 -d runtime -sourcepath ../backend/src/main/java:../dashboard-api ../dashboard-api/DashboardApi.java
npm --prefix ../frontend run build -- --outDir ../deploy/public --emptyOutDir
