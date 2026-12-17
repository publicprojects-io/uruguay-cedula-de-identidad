# uruguay-cedula-de-identidad-with-c

Validate the **Identity Card Number** of **Uruguay** — Cédula de Identidad (Uruguay) — in C.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The C twin of the Rust crate [`uruguay-cedula-de-identidad`](https://github.com/publicprojects-io/uruguay-cedula-de-identidad/tree/main/implementations/rust): same rules, same results.

## Introduction

Six or seven digits plus a trailing check digit, written 1.234.567-2. The body is left-padded with zeros to seven digits, multiplied by the weights 2,9,8,7,6,3,4 and summed, and the check digit is the amount that brings the sum to the next multiple of 10 (0 when it already is one).

**Where to find it:** Printed on the Cédula de Identidad issued by the Dirección Nacional de Identificación Civil, and asked for by health providers (ASSE and mutualistas), banks and government services.

| | |
|---|---|
| Country | Uruguay, ISO 3166 code `UY` |
| Identifier | Identity Card Number |
| Native name | Cédula de Identidad |
| Check digit | yes, verified by this package |

People mistype identifiers. A check digit, where the scheme has one, catches most single-digit
mistakes and swapped neighbours; format and date rules catch much of the rest. Validating at
the point of entry turns a silent data-quality problem into an immediate, specific message.

Validation is not verification. A valid value is well formed; only the issuing authority can say
whether it was issued, and to whom.

## Installation

Copy `include/uruguay_cedula_de_identidad.h` and `src/uruguay_cedula_de_identidad.c` into your project, or build the static library:

```sh
make            # build/liburuguay_cedula_de_identidad.a
make test       # unit tests, worked examples, README examples, and a sanitizer run
```

or with CMake:

```sh
cmake -S . -B build/cmake && cmake --build build/cmake && ctest --test-dir build/cmake
```

The library needs a C11 compiler and nothing else: no allocation in the common case, no global state, no locale. Include it as `#include "uruguay_cedula_de_identidad.h"`.

## Quick start

```c
#include "uruguay_cedula_de_identidad.h"

/* A well-formed value passes. */
uruguay_cedula_de_identidad_validate("1.234.567-2"); /* URUGUAY_CEDULA_DE_IDENTIDAD_OK */
uruguay_cedula_de_identidad_is_valid("1.234.567-2"); /* true */

/* A malformed value fails with the rule it broke. */
uruguay_cedula_de_identidad_validate("§.234.567-2"); /* URUGUAY_CEDULA_DE_IDENTIDAD_CHARACTERS */
```

## Tutorial

### 1. Validate what the user typed

```c
#include <assert.h>
#include "uruguay_cedula_de_identidad.h"

void example_validate(void) {
    const char *typed = "1.234.567-2";
    if (uruguay_cedula_de_identidad_validate(typed) == URUGUAY_CEDULA_DE_IDENTIDAD_OK) {
        /* Accept the value. */
    }
    assert(uruguay_cedula_de_identidad_is_valid(typed));
}
```

### 2. Tell the user what is wrong

```c
#include <assert.h>
#include <string.h>
#include "uruguay_cedula_de_identidad.h"

static const char *message(uruguay_cedula_de_identidad_result result) {
    switch (result) {
    case URUGUAY_CEDULA_DE_IDENTIDAD_OK:
        return "";
    case URUGUAY_CEDULA_DE_IDENTIDAD_CHARACTERS:
        return "This number contains characters that are not allowed.";
    case URUGUAY_CEDULA_DE_IDENTIDAD_LENGTH:
        return "This number has the wrong number of characters.";
    case URUGUAY_CEDULA_DE_IDENTIDAD_CHECKSUM:
        return "This number looks mistyped: its check digit does not match.";
    case URUGUAY_CEDULA_DE_IDENTIDAD_DATE:
        return "The date of birth in this number is not a real date.";
    case URUGUAY_CEDULA_DE_IDENTIDAD_STRUCTURE:
        return "This number does not follow the issuing rules.";
    }
    return "This number is not valid.";
}

void example_message(void) {
    assert(strcmp(message(uruguay_cedula_de_identidad_validate("§.234.567-2")), "This number contains characters that are not allowed.") == 0);
}
```

### 3. Keep the validated value

```c
#include <assert.h>
#include <string.h>
#include "uruguay_cedula_de_identidad.h"

void example_parse(void) {
    uruguay_cedula_de_identidad_value id;
    if (uruguay_cedula_de_identidad_parse("1.234.567-2", &id) == URUGUAY_CEDULA_DE_IDENTIDAD_OK) {
        /* id.compact holds the compact form, ready to store. */
        assert(strcmp(id.compact, "12345672") == 0);
    }
}
```

### 4. Normalize before storing

```c
#include <assert.h>
#include <string.h>
#include "uruguay_cedula_de_identidad.h"

void example_compact(void) {
    char out[64];
    /* Returns the length the compact form needs, like snprintf. */
    size_t needed = uruguay_cedula_de_identidad_compact("1.234.567-2", out, sizeof out);
    assert(needed < sizeof out);
    assert(strcmp(out, "12345672") == 0);
}
```

### 5. Check many values at once

```c
#include <assert.h>
#include "uruguay_cedula_de_identidad.h"

void example_many(void) {
    const char *inputs[] = {"1.234.567-2", "§.234.567-2", ""};
    size_t accepted = 0;
    size_t problems = 0;
    for (size_t i = 0; i < sizeof inputs / sizeof inputs[0]; i++) {
        if (uruguay_cedula_de_identidad_is_valid(inputs[i])) {
            accepted++;
        } else {
            problems++;
        }
    }
    assert(accepted == 1 && problems == 2);
}
```

### 6. Describe an invalid value

```c
#include <assert.h>
#include <string.h>
#include "uruguay_cedula_de_identidad.h"

void example_describe(void) {
    uruguay_cedula_de_identidad_result result = uruguay_cedula_de_identidad_validate("§.234.567-2");
    assert(result == URUGUAY_CEDULA_DE_IDENTIDAD_CHARACTERS);
    /* The description names the rule; it never contains any part of the input. */
    assert(strcmp(uruguay_cedula_de_identidad_describe(result), "characters that cannot appear in this identifier") == 0);
}
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `1.234.567-2` | `URUGUAY_CEDULA_DE_IDENTIDAD_OK` |
| `1.234.567-3` | `URUGUAY_CEDULA_DE_IDENTIDAD_CHECKSUM` |
| `1.234.56` | `URUGUAY_CEDULA_DE_IDENTIDAD_LENGTH` |
| `1.234.56x-2` | `URUGUAY_CEDULA_DE_IDENTIDAD_CHARACTERS` |
| `123.456-1` | `URUGUAY_CEDULA_DE_IDENTIDAD_OK` |
| `123.456-2` | `URUGUAY_CEDULA_DE_IDENTIDAD_CHECKSUM` |
| `§.234.567-2` | `URUGUAY_CEDULA_DE_IDENTIDAD_CHARACTERS` |

## Format

Six or seven digits plus a trailing check digit, written 1.234.567-2. The body is left-padded with zeros to seven digits, multiplied by the weights 2,9,8,7,6,3,4 and summed, and the check digit is the amount that brings the sum to the next multiple of 10 (0 when it already is one).

## Validation rules

Six or seven digits and a check digit: the digits, left-padded to seven, times 2 9 8 7 6 3 4, and 10 minus the sum modulo 10.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `URUGUAY_CEDULA_DE_IDENTIDAD_CHARACTERS` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `1.234.56x-2` |
| `URUGUAY_CEDULA_DE_IDENTIDAD_LENGTH` | too few or too many characters once separators are removed | `1.234.56` |
| `URUGUAY_CEDULA_DE_IDENTIDAD_CHECKSUM` | the check digit or check letter does not match the rest of the number, which usually means a typing mistake | `1.234.567-3` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `uruguay_cedula_de_identidad_result uruguay_cedula_de_identidad_validate(const char *value)` | Check a value: `URUGUAY_CEDULA_DE_IDENTIDAD_OK`, or the kind of the first rule it broke. |
| `bool uruguay_cedula_de_identidad_is_valid(const char *value)` | Check a value when only yes or no matters. |
| `size_t uruguay_cedula_de_identidad_compact(const char *value, char *out, size_t out_size)` | Write the normalized form that is validated and stored; returns the length it needs, like `snprintf`. |
| `uruguay_cedula_de_identidad_validate_n`, `uruguay_cedula_de_identidad_is_valid_n`, `uruguay_cedula_de_identidad_compact_n` | The same, for a string given by pointer and length (which may hold NUL bytes). |
| `uruguay_cedula_de_identidad_result uruguay_cedula_de_identidad_parse(const char *value, uruguay_cedula_de_identidad_value *out)` | Validate and keep the compact form in a `uruguay_cedula_de_identidad_value`. |
| `const char *uruguay_cedula_de_identidad_describe(uruguay_cedula_de_identidad_result result)` | A short description of the rule, which never contains any part of the input. |
| `uruguay_cedula_de_identidad_result` | `URUGUAY_CEDULA_DE_IDENTIDAD_OK` (0), `URUGUAY_CEDULA_DE_IDENTIDAD_CHARACTERS`, `URUGUAY_CEDULA_DE_IDENTIDAD_LENGTH`, `URUGUAY_CEDULA_DE_IDENTIDAD_CHECKSUM`, `URUGUAY_CEDULA_DE_IDENTIDAD_DATE`, `URUGUAY_CEDULA_DE_IDENTIDAD_STRUCTURE`. |

Every function is total over NUL-terminated strings, of any length and any bytes, and never reads or writes out of bounds. A `NULL` value is rejected as `URUGUAY_CEDULA_DE_IDENTIDAD_CHARACTERS` (and compacts to the empty string). Every public symbol starts with `uruguay_cedula_de_identidad_` or `URUGUAY_CEDULA_DE_IDENTIDAD_`, so this library links together with the other libraries of its family. Full documentation is in the Doxygen comments of `include/uruguay_cedula_de_identidad.h`.

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the Doxygen comments and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Built with `-std=c11 -Wall -Wextra -Wpedantic -Werror -Wconversion -Wsign-conversion`, and tested under AddressSanitizer and UndefinedBehaviorSanitizer; byte-level ASCII tests, as the Rust crate's.
- **No allocation in the common case.** The compact form is built in a 256-byte stack buffer; only a compact form longer than that (far beyond any identifier) is built on the heap, so even a very long string gets exactly the Rust crate's answer.
- **Same as Rust.** Results match the Rust crate `uruguay-cedula-de-identidad` for every input.

## Privacy and security

A national identifier is personal data, and in many countries a sensitive one. Validate it where
it is entered; store it only where it is needed; keep it out of logs, URLs, analytics and error
messages. This package never logs, stores or transmits anything, and its errors carry no part
of the input.

## Limitations

- A valid value is well formed, not necessarily issued, current or belonging to the person who
  presents it. Only the issuing authority can confirm that.
- Only published rules are applied. The check digit is verified.
- Rules follow the scheme as documented in the references below; issuing practice can change.

## Development

```sh
make test    # unit tests, worked examples, README examples, sanitizer run
make clean
```

## References

- [Cédula de identidad](https://en.wikipedia.org/wiki/C%C3%A9dula_de_identidad)
- [Specification](spec/index.md)
- Lily Design System `uruguay-cedula-de-identidad-input` and `uruguay-cedula-de-identidad-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
