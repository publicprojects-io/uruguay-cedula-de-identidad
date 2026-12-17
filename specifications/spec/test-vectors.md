---
title: "Test vectors: Identity Card Number (Uruguay)"
identifier: uruguay-cedula-de-identidad
version: 0.1.0
status: accepted
---

# Test vectors: Identity Card Number (Uruguay)

Every row is a test that an implementation MUST pass ([REQ-30](requirements.md#req-30),
[REQ-31](requirements.md#req-31)). The same vectors are in
[test-vectors.json](../test-vectors.json). Each comes from the reference implementation's
documentation and tests and is checked against it. Inputs are shown in backticks;
"(empty string)" is the empty string, and `\|` stands for a vertical bar.

## Worked examples

`Expected` is `Ok` (valid) or the error kind `validate(input)` reports. `Compact form` is
`compact(input)`.

| ID | Input | Expected | Compact form |
|---|---|---|---|
| <a id="tv-1"></a>TV-1 | `1.234.567-2` | `Ok` | `12345672` |
| <a id="tv-2"></a>TV-2 | `1.234.567-3` | `Checksum` | `12345673` |
| <a id="tv-3"></a>TV-3 | `1.234.56` | `Length` | `123456` |
| <a id="tv-4"></a>TV-4 | `1.234.56x-2` | `Characters` | `123456x2` |
| <a id="tv-5"></a>TV-5 | `123.456-1` | `Ok` | `1234561` |
| <a id="tv-6"></a>TV-6 | `123.456-2` | `Checksum` | `1234562` |
| <a id="tv-7"></a>TV-7 | `§.234.567-2` | `Characters` | `§2345672` |

## Compact examples

| ID | Input | `compact(input)` |
|---|---|---|
| <a id="cv-1"></a>CV-1 | `1.234.567-2` | `12345672` |
| <a id="cv-2"></a>CV-2 | `1.234.567-3` | `12345673` |
| <a id="cv-3"></a>CV-3 | `1.234.56` | `123456` |
| <a id="cv-4"></a>CV-4 | `1.234.56x-2` | `123456x2` |
| <a id="cv-5"></a>CV-5 | `123.456-1` | `1234561` |
| <a id="cv-6"></a>CV-6 | `123.456-2` | `1234562` |
