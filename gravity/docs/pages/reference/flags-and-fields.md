# Flags and fields

Only what gravity adds. Everything else is upstream's.

| Flag | Default | What |
|---|---|---|
| `--model-sha256 HEX` | off | sha256 of the model file (64 hex digits). The server refuses to start on a mismatch. Env `LLAMA_ARG_MODEL_SHA256`. |
| `--lora-sha256 HEX` | off | sha256 of one LoRA file. Give once per `--lora` / `--lora-scaled`, same order. Repeatable or comma-separated. |
| `--eval-mode` | off | Reproducible evaluation, see [What gravity adds](../explanation/what-gravity-adds.md). Env `LLAMA_ARG_EVAL_MODE`. |
| `--lora-init-without-apply` | off | Load adapters with every global scale at 0. Eval mode turns it on. |
| `--gravity-stream` | off | Experimental. Read MoE cache misses from the model file. Needs `--moe-cache-mib`. Env `LLAMA_ARG_GRAVITY_STREAM`. |
| `--gravity-stream-threads N` | 4 | Read threads for `--gravity-stream`. Env `LLAMA_ARG_GRAVITY_STREAM_THREADS`. |
| `--gravity-residency-mib N` | 0 (off) | Prototype. Keep resident expert bytes of the mmap under N MiB. Env `LLAMA_ARG_GRAVITY_RESIDENCY_MIB`. |

| Response field | Where | What |
|---|---|---|
| `gravity` | eval-mode responses, `GET /props` | Provenance object, fields listed in [What gravity adds](../explanation/what-gravity-adds.md). |
| `gravity.filled` | eval-mode responses | Request fields gravity filled with a default. |
| `gravity.overridden` | eval-mode responses | Request fields gravity forced (`cache_prompt`). |
| `gravity.devices_used`, `device_info`, `layers_on_device`, `output_device` | eval-mode responses, `GET /props` | Where the model runs. |
