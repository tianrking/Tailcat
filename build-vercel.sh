#!/usr/bin/env bash
set -euo pipefail

if [[ -s public/tailcat.wasm && -s public/vendor/wasm_exec.js ]]; then
  exit 0
fi

scratch="$(mktemp -d)"
trap 'rm -rf "$scratch"' EXIT
toolchain="go1.27.4.linux-amd64.tar.gz"
curl -fsSL --retry 3 "https://go.dev/dl/$toolchain" -o "$scratch/$toolchain"
printf '%s  %s\n' '7226736c2339719cda28fbf3a54d71aa63bcefe376e98cef00034268dab24840' "$scratch/$toolchain" | sha256sum -c -
tar -xzf "$scratch/$toolchain" -C "$scratch"
export GOTOOLCHAIN=local
(
  cd engine
  GOOS=js GOARCH=wasm "$scratch/go/bin/go" build -trimpath -ldflags '-s -w' -o ../public/tailcat.wasm .
)
cp "$scratch/go/lib/wasm/wasm_exec.js" public/vendor/
cp "$scratch/go/LICENSE" public/vendor/LICENSE-go
