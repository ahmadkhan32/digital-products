#!/usr/bin/env bash
# Run from the WordPress root of a fresh staging site after installation and import.
set -euo pipefail
root="$(cd "$(dirname "$0")" && pwd)"
plugins="$(wp plugin path --dir)"
themes="$(wp theme path)"
find "$plugins/waris-hub" "$themes/wp-foundation" -name '*.php' -exec php -l '{}' \;
wp eval-file "$root/wordpress-smoke.php"
