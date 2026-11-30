# Measured

From GR1, our noise-floor test, which checks whether the same server gives the same answers twice. Model: Qwen3.5-9B Q4_K_M. Machine: Apple M3 Pro (Metal). Base arm only, 20 MATH-500 problems (the first 20 of the "confirm" split, the half we hold aside to confirm results), sampled with the settings from our model card (temperature 1.0, top_p 0.95, top_k 20, min_p 0, presence penalty 1.5, thinking off), seed 0, token cap 1024. This tests determinism, not accuracy. The base arm hit the 1024-token cap on 11 of 20 items. The cap is low on purpose, and the 10 of 20 correct answers are not a result.

| Server | Comparison | Byte-identical answers |
|---|---|---|
| stock llama.cpp b12359, 1 slot | run 1 vs run 2 | 20 of 20 |
| stock llama.cpp b12359, 4 slots | vs the 1-slot run | 3 of 20 |
| gravity `--eval-mode` (1 slot), Mac (Metal) | base arm rerun | 20 of 20 |
| gravity `--eval-mode` (1 slot), Linux (CUDA) | base arm rerun | 20 of 20 |

In the same test, a fresh stock server with `--lora-init-without-apply` ran the adapter at scale 1.0 for a request without `lora` (5 of 5 prompts).

## Mac benchmark: a 17.7 GB model on an 18 GB Mac

One Mac, one model, one prompt. A measurement, not a speed claim.

| Arm | Generation tok/s, 3 runs | Median | Prompt tok/s |
|---|---|---|---|
| stock (experts in host memory, `-cmoe`) | 8.22, 7.78, 8.15 | 8.15 | 1.81 to 2.17 |
| cache (`--moe-cache-mib 4096`) | 3.63, 4.77, 3.88 | 3.88 | 0.90 to 0.96 |
| stream (`--gravity-stream`) | 12.51, 12.78, 12.38 | 12.51 | 5.34 to 5.60 |

- Machine: Mac M3 Pro, 18 GB, Metal.
- Model: Qwen3-VL-30B-A3B UD-Q4_K_XL, 17,715,664,608 bytes, sha256 `9874db2e…`.
- gravity commit `9341a670e`.
- Prompt "Once upon a time", 128 tokens out, context 4096, seed 1, temperature 0.
- Warm runs only. Cold start is not run yet.
- Cache and stream gave the same output text (sha256 `72859f9a`). Stock gave different text: experts on the CPU take a different numeric path.
- The size bar on the [gravity page](https://astro-weights.dev/gravity/) compares file size with installed memory. It is not memory in use.

```bash
llama-completion -m Qwen3-VL-30B-A3B-Instruct-UD-Q4_K_XL.gguf \
  -p "Once upon a time" -n 128 --seed 1 --temp 0 -c 4096 \
  -ngl 99 -cmoe -fit off --no-repack \
  --moe-cache-mib 4096 --gravity-stream
```

Cache arm: drop `--gravity-stream`. Stock arm: drop the last line (`--moe-cache-mib 4096 --gravity-stream`). Script: [`scripts/gravity-bench.py`](https://github.com/astro-weights/gravity/blob/main/scripts/gravity-bench.py).

Not run yet: cold start, a model larger than memory, other machines.
