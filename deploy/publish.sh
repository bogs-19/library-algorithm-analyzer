#!/bin/sh
set -eu
cd "$(dirname "$0")"
sh prepare.sh
export VERCEL_TELEMETRY_DISABLED=1
if [ -d /workspace/.npm ]; then
  export npm_config_cache=/workspace/.npm
  export XDG_DATA_HOME=/workspace/.vc-data
  export XDG_CACHE_HOME=/workspace/.vc-cache
fi
exec npm exec --yes --package=vercel@69.10.0 -- vercel deploy --prod --yes --non-interactive "$@"
