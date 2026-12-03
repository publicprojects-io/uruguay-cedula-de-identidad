# Spec: Identity Card Number (Uruguay) — Swift

- **Package**: `uruguay-cedula-de-identidad-with-swift`
- **Source**: [`Sources/PublicProjectsUruguayCedulaDeIdentidad/UruguayCedulaDeIdentidad.swift`](../Sources/PublicProjectsUruguayCedulaDeIdentidad/UruguayCedulaDeIdentidad.swift)
- **Status**: implemented
- **Twin**: the Rust crate `uruguay-cedula-de-identidad`, whose spec has the same rules and worked examples
- **Rules source**: Lily Design System `uruguay-cedula-de-identidad` components and validator; [Cédula de identidad](https://en.wikipedia.org/wiki/C%C3%A9dula_de_identidad)

This file is the contract for the package and the source of truth. Where the code, the
Swift doc comments, the README or the tests disagree with it, this file wins: fix the other file, or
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

### `UruguayCedulaDeIdentidad.compact(_ value: String) -> String`

- The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
- Total over strings; never traps.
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

### `UruguayCedulaDeIdentidad.validate(_ value: String) -> ErrorKind?`

- Validates the compact form; therefore validating `x` and validating `compact(x)` agree.
- Rules: Six or seven digits and a check digit: the digits, left-padded to seven, times 2 9 8 7 6 3 4, and 10 minus the sum modulo 10.
- The rules are tried in this order and the first broken is returned:

1. `.characters`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
2. `.length`: too few or too many characters once separators are removed.
3. `.checksum`: the check digit or check letter does not match the rest of the number, which usually means a typing mistake.

- Nothing is repaired: no trimming to length, padding, re-casing or guessing.
- `nil` means well formed, not issued.
- For every string, the result is the same as the Rust crate's `validate`
  (`Ok(())` ↔ `nil`, `Err(Error::K)` ↔ `ErrorKind.k`, whose `rawValue` is `"K"`).

- `validate` returns either `nil` or an `ErrorKind`.
- `isValid(x)` is true exactly when `validate(x)` is `nil`.
- `parse(x)` throws `e` exactly when `validate(x)` returns `e`; otherwise it returns a `UruguayCedulaDeIdentidad` holding `compact(x)`. `UruguayCedulaDeIdentidad(x)` is `nil` exactly when `parse(x)` throws.
- `UruguayCedulaDeIdentidad.value` and `description` give the compact form; encoding writes it as a single string and decoding validates as `parse` does; two values are equal when the UTF-8 bytes of their compact forms are equal, and order by those bytes.

### Error kinds

| Kind | Description | Reachable in this package |
|---|---|---|
| `.characters` | `characters that cannot appear in this identifier` | yes |
| `.length` | `the wrong number of characters` | yes |
| `.checksum` | `the check digit or check letter does not match` | yes |
| `.date` | `an embedded date that is not a real calendar date` | no |
| `.structure` | `a structural rule of the scheme is broken` | no |

No error carries any part of the input.

## Worked examples

Each row is asserted by the package's tests, and by the Rust twin's.

| Input | Result |
|---|---|
| `1.234.567-2` | `nil` |
| `1.234.567-3` | `.checksum` |
| `1.234.56` | `.length` |
| `1.234.56x-2` | `.characters` |
| `123.456-1` | `nil` |
| `123.456-2` | `.checksum` |
| `§.234.567-2` | `.characters` |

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
2. the code in `Sources/PublicProjectsUruguayCedulaDeIdentidad/UruguayCedulaDeIdentidad.swift`, and the Rust twin's;
3. the Swift doc comments and the README;
4. the tests, including the worked examples table above.

## References

- [Cédula de identidad](https://en.wikipedia.org/wiki/C%C3%A9dula_de_identidad)
- Lily Design System `uruguay-cedula-de-identidad-input` and `uruguay-cedula-de-identidad-view` component documentation.
