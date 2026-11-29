# Fodecorses ↔ Judginger Integration

## 1. How the two projects identify a problem

Judginger does **not** use its database numeric `problemId` as the public problem key. Its API path variable is checked with `findByProblemKey(...)`, so Fodecorses must store the exact string `problemKey` from Judginger. Example: `tea-blend`.

The Fodecorses Problem document stores this value in `judgeProblemKey`.

## 2. Register the problem on Judginger first

Judginger currently creates a judge-side problem with:

`POST /problems` as `multipart/form-data` with these parts:

- `problem`: JSON with `problemKey`, `problemDescription`, `timeLimit` (seconds), and `memoryLimit` (MB)
- `main-solution`: the trusted reference `.cpp` file
- `input-files`: one or more `.in` files

Judginger runs the reference solution to generate expected outputs. It does not accept the Fodecorses `expectedOutput` values through this create endpoint.

After the Judge-side problem is created, copy its exact `problemKey` into the **Judge Problem Key** field in Fodecorses Add/Edit Problem form.

When `JUDGE_BASE_URL` is configured, Fodecorses checks the key with `GET /problems/{problemKey}` before saving it.

## 3. Submission request sent by Fodecorses

Node sends a multipart request to:

`POST {JUDGE_BASE_URL}/judge/problems/{judgeProblemKey}/submissions`

Parts:

- `submission` (`application/json`): `{ "time_limit": 2, "memory_limit": 256 }`
- `file`: `solution.cpp`

Fodecorses stores time limits in milliseconds and converts them to seconds for Judginger. Memory stays in MB. Judginger accepts time limits 1–20 seconds and memory limits 256–1024 MB.

## 4. Verdict mapping

| Judginger | Fodecorses |
|---|---|
| `AC` | `ACCEPTED` |
| `WA` | `WRONG_ANSWER` |
| `TLE` | `TIME_LIMIT_EXCEEDED` |
| `MLE` | `MEMORY_LIMIT_EXCEEDED` |
| `RE` | `RUNTIME_ERROR` |
| `CE` | `COMPILATION_ERROR` |

Judginger also returns `submissionId`, `test`, `time` (milliseconds), and `memory` (KB). Fodecorses stores these as `judgeSubmissionId`, `judgeTest`, `executionTime`, and `memoryUsed`.

## 5. Configuration

Set in `backend/.env`:

```env
JUDGE_BASE_URL=http://<VM_REACHABLE_IP>:8080
JUDGE_TIMEOUT_MS=120000
```

Use the VM IP reachable **from the machine running Node.js**. Do not use `localhost` unless Node and Judginger run on the same machine/network namespace. The archive's Spring Boot configuration does not set `server.port`, so Spring Boot's default port is 8080.

## 6. Important operational/security warning

The Judginger README explicitly says submitted C++ code currently runs as the Judge server's own OS user without a sandbox. Do not expose this service to the public internet or accept untrusted public submissions in this state. Keep the VM on a private/host-only network, restrict the Judge port at the VM firewall to the Fodecorses backend host, and implement a real sandbox (e.g. isolated containers with resource/network/filesystem restrictions) before public deployment.

Judginger's current submission endpoint is synchronous: the Fodecorses API request waits for compilation and judging to finish. It currently returns one final verdict and (for failed runs) the failing test number, not a detailed result for every test.
