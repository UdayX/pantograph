#!/bin/sh
# Installs the Pantograph extension for the current user (Illustrator: Window > Extensions > Pantograph).
# It's unsigned, so this also turns on CEP's PlayerDebugMode, which lets Adobe apps load unsigned extensions.
set -e
SRC="$(cd "$(dirname "$0")" && pwd)/extension"
DEST="$HOME/Library/Application Support/Adobe/CEP/extensions/com.scaletool"
if [ ! -f "$SRC/CSXS/manifest.xml" ]; then
  echo "Can't find the extension folder next to install.sh. Keep them in the same folder, then run this again." >&2
  exit 1
fi
mkdir -p "$(dirname "$DEST")"
rm -rf "$DEST"
cp -R "$SRC" "$DEST"
xattr -dr com.apple.quarantine "$DEST" 2>/dev/null || true # clear macOS's "downloaded from the internet" flag
for v in 9 10 11 12 13; do defaults write "com.adobe.CSXS.$v" PlayerDebugMode 1; done
echo "Installed to $DEST"
echo "Restart Illustrator, then Window > Extensions > Pantograph."
