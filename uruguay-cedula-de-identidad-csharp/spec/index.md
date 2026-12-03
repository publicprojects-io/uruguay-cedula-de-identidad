# Spec: Identity Card Number (Uruguay) — C#

- **Package**: `PublicProjects.UruguayCedulaDeIdentidad`
- **Source**: [`src/PublicProjects.UruguayCedulaDeIdentidad/UruguayCedulaDeIdentidad.cs`](../src/PublicProjects.UruguayCedulaDeIdentidad/UruguayCedulaDeIdentidad.cs)
- **Status**: implemented
- **Twin**: the Rust crate `uruguay-cedula-de-identidad`, whose spec has the same rules and worked examples
- **Rules source**: Lily Design System `uruguay-cedula-de-identidad` components and validator; [Cédula de identidad](https://en.wikipedia.org/wiki/C%C3%A9dula_de_identidad)

This file is the contract for the package and the source of truth. Where the code, the
XML documentation, the README or the tests disagree with it, this file wins: fix the other file, or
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

### `UruguayCedulaDeIdentidad.Compact(string value) : string`

- The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
- Total over strings; throws `ArgumentNullException` only for null.
- Idempotent: `Compact(Compact(x)) == Compact(x)`.

| Input | `compact` |
|---|---|
| `1.234.567-2` | `12345672` |
| `1.234.567-3` | `12345673` |
| `1.234.56` | `123456` |
| `1.234.56x-2` | `123456x2` |
| `123.456-1` | `1234561` |
| `123.456-2` | `1234562` |

## Contract

### `UruguayCedulaDeIdentidad.Validate(string value) : UruguayCedulaDeIdentidadError?`

- Validates the compact form; therefore validating `x` and validating `compact(x)` agree.
- Rules: Six or seven digits and a check digit: the digits, left-padded to seven, times 2 9 8 7 6 3 4, and 10 minus the sum modulo 10.
- The rules are tried in this order and the first broken is returned:

1. `UruguayCedulaDeIdentidadError.Characters`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
2. `UruguayCedulaDeIdentidadError.Length`: too few or too many characters once separators are removed.
3. `UruguayCedulaDeIdentidadError.Checksum`: the check digit or check letter does not match the rest of the number, which usually means a typing mistake.

- Nothing is repaired: no trimming to length, padding, re-casing or guessing.
- `null` means well formed, not issued.
- For every string, the result is the same as the Rust crate's `validate`
  (`Ok(())` ↔ `null`, `Err(Error::K)` ↔ `UruguayCedulaDeIdentidadError.K`).

- `UruguayCedulaDeIdentidad.IsValid(x)` is true exactly when `Validate(x)` is null; it is false for null.
- `UruguayCedulaDeIdentidad.Parse(x)` throws `UruguayCedulaDeIdentidadException` with `Error == e` exactly when `Validate(x) == e`; otherwise it holds `Compact(x)`.
- `UruguayCedulaDeIdentidad.TryParse(x, out id)` returns false exactly when `Parse` would throw.
- `Value` and `ToString()` give the compact form; equality and hashing compare it.
- The constructor is private; `default` holds an empty string and was never validated.

### Error kinds

| Kind | Description | Reachable in this package |
|---|---|---|
| `UruguayCedulaDeIdentidadError.Characters` | `characters that cannot appear in this identifier` | yes |
| `UruguayCedulaDeIdentidadError.Length` | `the wrong number of characters` | yes |
| `UruguayCedulaDeIdentidadError.Checksum` | `the check digit or check letter does not match` | yes |
| `UruguayCedulaDeIdentidadError.Date` | `an embedded date that is not a real calendar date` | no |
| `UruguayCedulaDeIdentidadError.Structure` | `a structural rule of the scheme is broken` | no |

No error carries any part of the input.

## Worked examples

Each row is asserted by the package's tests, and by the Rust twin's.

| Input | Result |
|---|---|
| `1.234.567-2` | `null` |
| `1.234.567-3` | `UruguayCedulaDeIdentidadError.Checksum` |
| `1.234.56` | `UruguayCedulaDeIdentidadError.Length` |
| `1.234.56x-2` | `UruguayCedulaDeIdentidadError.Characters` |
| `123.456-1` | `null` |
| `123.456-2` | `UruguayCedulaDeIdentidadError.Checksum` |
| `§.234.567-2` | `UruguayCedulaDeIdentidadError.Characters` |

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
2. the code in `src/PublicProjects.UruguayCedulaDeIdentidad/UruguayCedulaDeIdentidad.cs`, and the Rust twin's;
3. the XML documentation and the README;
4. the tests, including the worked examples table above.

## References

- [Cédula de identidad](https://en.wikipedia.org/wiki/C%C3%A9dula_de_identidad)
- Lily Design System `uruguay-cedula-de-identidad-input` and `uruguay-cedula-de-identidad-view` component documentation.
