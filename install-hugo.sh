#!/usr/bin/env bash
# Install the Hugo version pinned in .hugo-version from Hugo's official GitHub
# releases (Debian/Ubuntu).
#
#   ./install-hugo.sh          install the pinned version
#   ./install-hugo.sh --check  report whether a newer stable release exists
set -euo pipefail

repo=gohugoio/hugo
want=$(tr -d '[:space:]' < "$(dirname "${BASH_SOURCE[0]}")/.hugo-version")
[[ $want =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo "Bad version in .hugo-version: '$want'" >&2; exit 1; }

case "${1:-}" in
  "") ;;
  --check)
    # /releases/latest redirects to /releases/tag/vX.Y.Z and skips prereleases.
    url=$(curl -fsSL -o /dev/null -w '%{url_effective}' "https://github.com/$repo/releases/latest")
    echo "Pinned: $want"
    echo "Latest: ${url##*/v}"
    exit ;;
  *) echo "Usage: $0 [--check]" >&2; exit 2 ;;
esac

have=$(dpkg-query -W -f='${Version}' hugo 2>/dev/null || true)
if [[ $have == "$want" ]]; then
  echo "Hugo $want is already installed."
  exit
fi

deb="hugo_${want}_linux-$(dpkg --print-architecture).deb"
sums="hugo_${want}_checksums.txt"
base="https://github.com/$repo/releases/download/v$want"

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
chmod 755 "$tmp"  # let apt's sandbox user read the package
cd "$tmp"

echo "Downloading $deb"
curl -fsSL --remote-name-all "$base/$deb" "$base/$sums"
sha256sum -c --ignore-missing "$sums"

# --allow-downgrades so that pinning an older version rolls back.
sudo apt-get install --allow-downgrades "$tmp/$deb"
hugo version
