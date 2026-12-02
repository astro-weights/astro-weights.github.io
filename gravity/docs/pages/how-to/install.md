# Install on a Mac

gravity 0.1.4 has one prebuilt package, for macOS on Apple silicon (arm64). On other platforms, [build from source](build.md).

## Homebrew

```bash
brew install astro-weights/tap/gravity
```

It puts one command on your PATH, `gravity`. The binaries it runs stay off PATH, so gravity installs beside Homebrew's `llama.cpp`.

## Install script

```bash
curl -fsSL https://raw.githubusercontent.com/astro-weights/gravity/main/scripts/install.sh | sh
```

The script checks the sha256, puts the `gravity` command in `~/.local/bin` and the binaries it runs in `~/.local/libexec/gravity`, and never uses sudo. It removes the `llama-server`, `llama-cli` and `llama-gravity-repack` that gravity 0.1.0 to 0.1.3 put in `~/.local/bin`; a `llama-server` or `llama-cli` there that is not gravity's stays. `GRAVITY_PREFIX` sets the install prefix and `GRAVITY_VERSION` sets the release.

## Tarball

Download the tarball and its checksum file into one folder, then check the tarball against the checksum:

```bash
curl -LO https://github.com/astro-weights/gravity/releases/download/gravity-v0.1.4/gravity-0.1.4-macos-arm64.tar.gz
curl -LO https://github.com/astro-weights/gravity/releases/download/gravity-v0.1.4/gravity-0.1.4-macos-arm64.tar.gz.sha256
shasum -a 256 -c gravity-0.1.4-macos-arm64.tar.gz.sha256
```

A match prints `gravity-0.1.4-macos-arm64.tar.gz: OK`. The expected sha256 is `402056f6934c5aa987aa5cf1b36890069a6b1ea82072af654f6946eacb1c174e`.

Unpack it and check the server's options:

```bash
tar -xzf gravity-0.1.4-macos-arm64.tar.gz
cd gravity-0.1.4-macos-arm64
bin/gravity serve --help
```

The build is unsigned and not notarized. Files fetched with `curl` run as they are. A file downloaded in a browser gets macOS's quarantine flag, and Gatekeeper blocks the binaries until you clear it. Run this in the folder that holds the unpacked directory:

```bash
xattr -dr com.apple.quarantine gravity-0.1.4-macos-arm64
```

## Check the build attestation

The tarball has a build attestation from the gravity repository's release workflow. Install the [GitHub CLI](https://cli.github.com/) and run:

```bash
gh attestation verify gravity-0.1.4-macos-arm64.tar.gz -R astro-weights/gravity
```
