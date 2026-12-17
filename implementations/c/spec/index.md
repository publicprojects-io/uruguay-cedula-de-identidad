# Spec: Identity Card Number (Uruguay) — C

- **Package**: `uruguay-cedula-de-identidad-with-c`
- **Source**: [`src/uruguay_cedula_de_identidad.c`](../src/uruguay_cedula_de_identidad.c)
- **Status**: implemented
- **Twin**: the Rust crate `uruguay-cedula-de-identidad`, whose spec has the same rules and worked examples
- **Rules source**: Lily Design System `uruguay-cedula-de-identidad` components and validator; [Cédula de identidad](https://en.wikipedia.org/wiki/C%C3%A9dula_de_identidad)

This file is the contract for the package and the source of truth. Where the code, the
Doxygen comments, the README or the tests disagree with it, this file wins: fix the other file, or
change this spec on purpose and bring the others, and the Rust twin, into line in the same change.

## Identifier

| | |
|---|---|
| Country | Uruguay |
| ISO 3166 code | `UY` |
| Identifier | Identity Card Number |
| Native name | Cédula de Identidad |
| Check digit | yes |

Six or seven digits plus a trailing check digit, written 1.234.567-2. The body is left-padded with zeros to seven digits, multiplied by the weights 2,9,8,7,6,3,4 and summed, and the check digit is the amount that brings the sum to the next multiple of 10 (0 when it already is one).

Where a person finds it: Printed on the Cédula de Identidad issued by the Dirección Nacional de Identificación Civil, and asked for by health providers (ASSE and mutualistas), banks and government services.

## Format

Six or seven digits plus a trailing check digit, written 1.234.567-2. The body is left-padded with zeros to seven digits, multiplied by the weights 2,9,8,7,6,3,4 and summed, and the check digit is the amount that brings the sum to the next multiple of 10 (0 when it already is one).

## Normalization

### `size_t uruguay_cedula_de_identidad_compact(const char *value, char *out, size_t out_size)`

- The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
- Total over strings; `NULL` compacts to the empty string; returns the full length and writes at most `out_size` bytes, NUL included.
- Idempotent: `compact(compact(x)) == compact(x)`.

| Input | `compact` |
|---|---|
| `1.234.567-2` | `12345672` |
| `1.234.567-3` | `12345673` |
| `1.234.56` | `123456` |
| `1.234.56x-2` | `123456x2` |
| `123.456-1` | `1234561` |
| `123.456-2` | `1234562` |

## Contract

### `uruguay_cedula_de_identidad_result uruguay_cedula_de_identidad_validate(const char *value)`

- Validates the compact form; therefore validating `x` and validating `compact(x)` agree.
- Rules: Six or seven digits and a check digit: the digits, left-padded to seven, times 2 9 8 7 6 3 4, and 10 minus the sum modulo 10.
- The rules are tried in this order and the first broken is returned:

1. `URUGUAY_CEDULA_DE_IDENTIDAD_CHARACTERS`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
2. `URUGUAY_CEDULA_DE_IDENTIDAD_LENGTH`: too few or too many characters once separators are removed.
3. `URUGUAY_CEDULA_DE_IDENTIDAD_CHECKSUM`: the check digit or check letter does not match the rest of the number, which usually means a typing mistake.

- Nothing is repaired: no trimming to length, padding, re-casing or guessing.
- `URUGUAY_CEDULA_DE_IDENTIDAD_OK` means well formed, not issued.
- For every string, the result is the same as the Rust crate's `validate`
  (`Ok(())` ↔ `URUGUAY_CEDULA_DE_IDENTIDAD_OK`, `Err(Error::K)` ↔ `URUGUAY_CEDULA_DE_IDENTIDAD_K`).

- `uruguay_cedula_de_identidad_validate` returns `URUGUAY_CEDULA_DE_IDENTIDAD_OK` (zero) or exactly one of the five error kinds; `NULL` gives `URUGUAY_CEDULA_DE_IDENTIDAD_CHARACTERS`.
- `uruguay_cedula_de_identidad_is_valid(x)` is true exactly when `uruguay_cedula_de_identidad_validate(x)` is `URUGUAY_CEDULA_DE_IDENTIDAD_OK`.
- `uruguay_cedula_de_identidad_compact(x, out, size)` returns the length of the compact form and, when `out` is not `NULL` and `size` is not zero, writes as much of it as fits followed by a NUL (as `snprintf` does); `out` may be `NULL` (then nothing is written).
- `uruguay_cedula_de_identidad_parse(x, &v)` returns what `uruguay_cedula_de_identidad_validate(x)` returns; on `URUGUAY_CEDULA_DE_IDENTIDAD_OK`, `v.compact` holds the compact form, otherwise the empty string.
- `uruguay_cedula_de_identidad_describe(k)` returns the fixed description of `k`, the same text as the Rust crate's `Display`.

### Error kinds

| Kind | Description | Reachable in this package |
|---|---|---|
| `URUGUAY_CEDULA_DE_IDENTIDAD_CHARACTERS` | `characters that cannot appear in this identifier` | yes |
| `URUGUAY_CEDULA_DE_IDENTIDAD_LENGTH` | `the wrong number of characters` | yes |
| `URUGUAY_CEDULA_DE_IDENTIDAD_CHECKSUM` | `the check digit or check letter does not match` | yes |
| `URUGUAY_CEDULA_DE_IDENTIDAD_DATE` | `an embedded date that is not a real calendar date` | no |
| `URUGUAY_CEDULA_DE_IDENTIDAD_STRUCTURE` | `a structural rule of the scheme is broken` | no |

No error carries any part of the input.

## Worked examples

Each row is asserted by the package's tests, and by the Rust twin's.

| Input | Result |
|---|---|
| `1.234.567-2` | `URUGUAY_CEDULA_DE_IDENTIDAD_OK` |
| `1.234.567-3` | `URUGUAY_CEDULA_DE_IDENTIDAD_CHECKSUM` |
| `1.234.56` | `URUGUAY_CEDULA_DE_IDENTIDAD_LENGTH` |
| `1.234.56x-2` | `URUGUAY_CEDULA_DE_IDENTIDAD_CHARACTERS` |
| `123.456-1` | `URUGUAY_CEDULA_DE_IDENTIDAD_OK` |
| `123.456-2` | `URUGUAY_CEDULA_DE_IDENTIDAD_CHECKSUM` |
| `§.234.567-2` | `URUGUAY_CEDULA_DE_IDENTIDAD_CHARACTERS` |

## Invariants

- Pure: no I/O, no global state, no locale; the same input always gives the same result.
- Total: no string makes validation fail with anything other than an error kind, including empty
  strings, multi-byte characters at any position and strings of any length.
- No runtime dependencies, no code shared with other packages.
- Errors never echo the input.

## Out of scope

- Whether the identifier was issued, is current, or belongs to a particular person.
- Formatting an identifier for display with separators.
- Other identifiers issued by the same authority with a different shape.

## Change workflow

A change to a rule, a signature or an error condition updates, together and in the same change:

1. this file, and the Rust twin's spec;
2. the code in `src/uruguay_cedula_de_identidad.c`, and the Rust twin's;
3. the Doxygen comments and the README;
4. the tests, including the worked examples table above.

## References

- [Cédula de identidad](https://en.wikipedia.org/wiki/C%C3%A9dula_de_identidad)
- Lily Design System `uruguay-cedula-de-identidad-input` and `uruguay-cedula-de-identidad-view` component documentation.
