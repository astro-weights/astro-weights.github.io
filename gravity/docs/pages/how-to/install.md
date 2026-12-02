# Install on a Mac

gravity 0.1.2 has one prebuilt package, for macOS on Apple silicon (arm64). On other platforms, [build from source](build.md).

## Homebrew

```bash
brew install astro-weights/tap/gravity
```

The formula conflicts with Homebrew's `llama.cpp`, because both install `llama-server` and `llama-cli`. If you have `llama.cpp`, run `brew unlink llama.cpp` first; `brew link llama.cpp` switches back.

## Install script

```bash
curl -fsSL https://raw.githubusercontent.com/astro-weights/gravity/main/scripts/install.sh | sh
```

The script checks the sha256, installs to `~/.local/bin` and never uses sudo. `GRAVITY_PREFIX` sets the install prefix and `GRAVITY_VERSION` sets the release.

## Tarball

Download the tarball and its checksum file into one folder, then check the tarball against the checksum:

```bash
curl -LO https://github.com/astro-weights/gravity/releases/download/gravity-v0.1.2/gravity-0.1.2-macos-arm64.tar.gz
curl -LO https://github.com/astro-weights/gravity/releases/download/gravity-v0.1.2/gravity-0.1.2-macos-arm64.tar.gz.sha256
shasum -a 256 -c gravity-0.1.2-macos-arm64.tar.gz.sha256
```

A match prints `gravity-0.1.2-macos-arm64.tar.gz: OK`. The expected sha256 is `eff78bfab7923452ddf12d0e514c1a72e42fd47a8cef3ebfadd0f4bec3e2e8c3`.

Unpack it and start the server:

```bash
tar -xzf gravity-0.1.2-macos-arm64.tar.gz
cd gravity-0.1.2-macos-arm64
bin/llama-server --help
```

The build is unsigned and not notarized. Files fetched with `curl` run as they are. A file downloaded in a browser gets macOS's quarantine flag, and Gatekeeper blocks the binaries until you clear it. Run this in the folder that holds the unpacked directory:

```bash
xattr -dr com.apple.quarantine gravity-0.1.2-macos-arm64
```

## Check the build attestation

The tarball has a build attestation from the gravity repository's release workflow. Install the [GitHub CLI](https://cli.github.com/) and run:

```bash
gh attestation verify gravity-0.1.2-macos-arm64.tar.gz -R astro-weights/gravity
```
