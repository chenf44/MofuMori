#!/bin/bash
# Run only the updater already inside the installed copy. Never source scripts from the selection.
set -u
export PATH=/usr/bin:/bin:/usr/sbin:/sbin
umask 077
[ "$#" -eq 4 ] || exit 2
root=$1
sourceApp=$2
old=$3
new=$4
case "$root" in */AppTranslocation/*) exit 10;; /*.app) ;; *) exit 11;; esac
case "$sourceApp" in /*.app) ;; *) exit 12;; esac
case "$sourceApp/" in "$root/"*) exit 12;; esac
case "$root/" in "$sourceApp/"*) exit 12;; esac
valid_version() { [[ "$1" =~ ^(0|[1-9][0-9]{0,4})\.(0|[1-9][0-9]{0,4})\.(0|[1-9][0-9]{0,4})$ ]]; }
newer() {
  local a b c x y z
  IFS=. read -r a b c <<< "$1"
  IFS=. read -r x y z <<< "$2"
  (( a>x || (a==x && b>y) || (a==x && b==y && c>z) ))
}
valid_version "$old" && valid_version "$new" && newer "$new" "$old" || exit 13
verify() (
  [ -d "$1" ] && [ ! -L "$1" ] && cd "$1" || exit 1
  [ -d Contents ] && [ ! -L Contents ] && cd Contents || exit 1
  for d in MacOS Resources; do [ -d "$d" ] && [ ! -L "$d" ] || exit 1; done
  local files=(Info.plist MacOS/PipMimi Resources/Desktop.js Resources/PipMimi.icns Resources/install.sh Resources/version.txt)
  local f
  for f in "${files[@]}" Resources/manifest.sha256; do
    [ -f "$f" ] && [ ! -L "$f" ] || exit 1
  done
  [ -x MacOS/PipMimi ] && [ "$(cat Resources/version.txt)" = "$2" ] || exit 1
  grep -Fq '<key>CFBundleIdentifier</key><string>com.chenf44.pipmimi</string>' Info.plist || exit 1
  grep -Fq "<key>CFBundleShortVersionString</key><string>$2</string>" Info.plist || exit 1
  grep -Fq '<key>CFBundleExecutable</key><string>PipMimi</string>' Info.plist || exit 1
  # A checksum detects broken downloads. It does not authenticate the publisher.
  shasum -a 256 "${files[@]}" | cmp -s - Resources/manifest.sha256 || exit 1
)
verify "$root" "$old" || exit 11
verify "$sourceApp" "$new" || exit 12
parent=${root%/*}
stash=$(mktemp -d "$parent/PipMimi Backup $old.XXXXXX") || exit 14
staged="$stash/Incoming.app"
previous="$stash/PipMimi.app"
# Copy with Apple's metadata and quarantine handling intact.
ditto --rsrc --extattr --qtn "$sourceApp" "$staged" || exit 15
verify "$staged" "$new" || exit 15
mv "$root" "$previous" || exit 16
if ! mv "$staged" "$root"; then
  if [ ! -e "$root" ] && mv "$previous" "$root"; then exit 17; fi
  exit 18
fi
# Ask Launch Services to open the replacement. Keep the backup even after a successful launch.
if ! /usr/bin/open -n "$root"; then
  if mv "$root" "$staged" && mv "$previous" "$root"; then exit 19; fi
  exit 18
fi
exit 0
