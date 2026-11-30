# Upstream base and licence

- Base: llama.cpp `v1.0.0`, commit `b1b770d90d94`.
- Move the base only to an upstream `v*` release, at most once a month, and make each move its own pull request.
- gravity's changes stay as separate commits on top of the base.

Details: [UPSTREAM.md](https://github.com/astro-weights/gravity/blob/main/UPSTREAM.md).

## Licence

MIT. Copyright (c) 2023-2026 The ggml authors. See [LICENSE](https://github.com/astro-weights/gravity/blob/main/LICENSE). gravity is built on llama.cpp by the ggml authors.

Dependencies:

- [yhirose/cpp-httplib](https://github.com/yhirose/cpp-httplib) - Single-header HTTP server, used by `llama-server` - MIT license
- [nothings/stb](https://github.com/nothings/stb) - Single-header image format decoder, used by multimodal subsystem - Public domain
- [nlohmann/json](https://github.com/nlohmann/json) - Single-header JSON library, used by various tools/examples - MIT License
- [mackron/miniaudio](https://github.com/mackron/miniaudio) - Single-header audio format decoder, used by multimodal subsystem - Public domain
- [sheredom/subprocess.h](https://github.com/sheredom/subprocess.h) - Single-header process launching solution for C and C++ - Public domain
