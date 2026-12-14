#!/usr/bin/env bash
set -euo pipefail

# package.json pins an exact version, so a plain `pnpm update` stays on it.
# --latest moves the pin to the npm `latest` dist-tag (newest stable release).
#
# This script runs right after a release is published. The registry can list
# the new version a few minutes before its tarball is downloadable (HTTP 404),
# so retry for a while instead of failing.
attempts=10
for attempt in $(seq 1 "$attempts"); do
    if pnpm update --latest @orchestrator-ui/orchestrator-ui-components; then
        exit 0
    fi
    if [ "$attempt" -lt "$attempts" ]; then
        echo "pnpm update failed (attempt $attempt/$attempts), retrying in 30s..."
        sleep 30
    fi
done
exit 1
