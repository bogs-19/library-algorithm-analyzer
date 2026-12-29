#!/bin/sh
set -eu
cd "$(dirname "$0")"
if [ -n "${JAVA_HOME:-}" ]; then
  PATH="$JAVA_HOME/bin:$PATH"
elif ! command -v javac >/dev/null; then
  PATH="/workspace/java21/usr/lib/jvm/java-21-openjdk-amd64/bin:$PATH"
fi
mkdir -p out
javac --release 21 -d out -sourcepath ../backend/src/main/java:. DashboardApi.java
exec java -cp out DashboardApi "$@"
