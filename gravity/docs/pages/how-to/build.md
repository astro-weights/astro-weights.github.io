# Build from source

Linux and macOS, from source. Same commands as gravity's CI.

```bash
git clone https://github.com/astro-weights/gravity
cd gravity
```

Linux (CPU):

```bash
cmake -B build -DGGML_NATIVE=OFF -DLLAMA_USE_PREBUILT_UI=OFF
cmake --build build --config Release -j "$(nproc)"
```

macOS (Apple silicon, Metal is on by default; the flag below is what CI sets):

```bash
cmake -B build -DGGML_NATIVE=OFF -DGGML_METAL=ON -DLLAMA_USE_PREBUILT_UI=OFF
cmake --build build --config Release -j "$(sysctl -n hw.ncpu)"
```

The binaries are `build/bin/llama-server` and `build/bin/llama-cli`. For CUDA, Vulkan, HIP and other backends, see [docs/build.md](https://github.com/astro-weights/gravity/blob/main/docs/build.md). `-DLLAMA_USE_PREBUILT_UI=OFF` skips the web UI download, so the server has no web UI.
