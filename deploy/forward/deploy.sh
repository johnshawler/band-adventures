#!/bin/sh
# Deploys the forwarding code as each old game's Worker.
cd "$(dirname "$0")" && for c in *.jsonc; do npx -y wrangler@latest deploy -c "$c" || exit 1; done
