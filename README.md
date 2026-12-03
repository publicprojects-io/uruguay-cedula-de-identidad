# Identity Card Number (Uruguay)

Validate the **Identity Card Number** of **Uruguay** — Cédula de Identidad (Uruguay) across
15 programming languages, backed by a single language-neutral specification.

## At a glance

| | |
|---|---|
| Country | Uruguay, ISO 3166 code `UY` |
| Identifier | Identity Card Number |
| Native name | Cédula de Identidad |
| Example | `1.234.567-2` (compact form `12345672`) |
| Check digit | yes, verified by every package |
| Error kinds reported | `Characters`, `Length`, `Checksum` |

Six or seven digits plus a trailing check digit, written 1.234.567-2. The body is left-padded with zeros to seven digits, multiplied by the weights 2,9,8,7,6,3,4 and summed, and the check digit is the amount that brings the sum to the next multiple of 10 (0 when it already is one).

**Where to find it:** Printed on the Cédula de Identidad issued by the Dirección Nacional de Identificación Civil, and asked for by health providers (ASSE and mutualistas), banks and government services.

## Format and validation rules

**Format:** Six or seven digits plus a trailing check digit, written 1.234.567-2. The body is left-padded with zeros to seven digits, multiplied by the weights 2,9,8,7,6,3,4 and summed, and the check digit is the amount that brings the sum to the next multiple of 10 (0 when it already is one).

**Rules:** Six or seven digits and a check digit: the digits, left-padded to seven, times 2 9 8 7 6 3 4, and 10 minus the sum modulo 10.

Validation is not verification: a valid value is well formed, not proof that the identifier was
issued or belongs to a particular person.

## Specification

- [Language-neutral specification](../specifications/uruguay-cedula-de-identidad-with-specifications/spec/index.md)
- [Algorithm (pseudocode)](../specifications/uruguay-cedula-de-identidad-with-specifications/spec/algorithm.md)
- [Test vectors (JSON)](../specifications/uruguay-cedula-de-identidad-with-specifications/test-vectors.json)
- [Cédula de identidad](https://en.wikipedia.org/wiki/C%C3%A9dula_de_identidad)

## Implementations

Every package is standalone, has zero runtime dependencies, and agrees with the Rust reference
crate on every input:

| Language | Package | Documentation | Package spec |
|---|---|---|---|
| C | [`uruguay-cedula-de-identidad-c`](uruguay-cedula-de-identidad-c/) | [README](uruguay-cedula-de-identidad-c/README.md) | [spec](uruguay-cedula-de-identidad-c/spec/index.md) |
| C++ | [`uruguay-cedula-de-identidad-cpp`](uruguay-cedula-de-identidad-cpp/) | [README](uruguay-cedula-de-identidad-cpp/README.md) | [spec](uruguay-cedula-de-identidad-cpp/spec/index.md) |
| C# | [`uruguay-cedula-de-identidad-csharp`](uruguay-cedula-de-identidad-csharp/) | [README](uruguay-cedula-de-identidad-csharp/README.md) | [spec](uruguay-cedula-de-identidad-csharp/spec/index.md) |
| Elixir | [`uruguay-cedula-de-identidad-elixir`](uruguay-cedula-de-identidad-elixir/) | [README](uruguay-cedula-de-identidad-elixir/README.md) | [spec](uruguay-cedula-de-identidad-elixir/spec/index.md) |
| Go | [`uruguay-cedula-de-identidad-go`](uruguay-cedula-de-identidad-go/) | [README](uruguay-cedula-de-identidad-go/README.md) | [spec](uruguay-cedula-de-identidad-go/spec/index.md) |
| Java | [`uruguay-cedula-de-identidad-java`](uruguay-cedula-de-identidad-java/) | [README](uruguay-cedula-de-identidad-java/README.md) | [spec](uruguay-cedula-de-identidad-java/spec/index.md) |
| JavaScript | [`uruguay-cedula-de-identidad-javascript`](uruguay-cedula-de-identidad-javascript/) | [README](uruguay-cedula-de-identidad-javascript/README.md) | [spec](uruguay-cedula-de-identidad-javascript/spec/index.md) |
| Kotlin | [`uruguay-cedula-de-identidad-kotlin`](uruguay-cedula-de-identidad-kotlin/) | [README](uruguay-cedula-de-identidad-kotlin/README.md) | [spec](uruguay-cedula-de-identidad-kotlin/spec/index.md) |
| PHP | [`uruguay-cedula-de-identidad-php`](uruguay-cedula-de-identidad-php/) | [README](uruguay-cedula-de-identidad-php/README.md) | [spec](uruguay-cedula-de-identidad-php/spec/index.md) |
| Python | [`uruguay-cedula-de-identidad-python`](uruguay-cedula-de-identidad-python/) | [README](uruguay-cedula-de-identidad-python/README.md) | [spec](uruguay-cedula-de-identidad-python/spec/index.md) |
| Ruby | [`uruguay-cedula-de-identidad-ruby`](uruguay-cedula-de-identidad-ruby/) | [README](uruguay-cedula-de-identidad-ruby/README.md) | [spec](uruguay-cedula-de-identidad-ruby/spec/index.md) |
| Rust | [`uruguay-cedula-de-identidad-rust`](uruguay-cedula-de-identidad-rust/) | [README](uruguay-cedula-de-identidad-rust/README.md) | [spec](uruguay-cedula-de-identidad-rust/spec/index.md) |
| Swift | [`uruguay-cedula-de-identidad-swift`](uruguay-cedula-de-identidad-swift/) | [README](uruguay-cedula-de-identidad-swift/README.md) | [spec](uruguay-cedula-de-identidad-swift/spec/index.md) |
| TypeScript | [`uruguay-cedula-de-identidad-typescript`](uruguay-cedula-de-identidad-typescript/) | [README](uruguay-cedula-de-identidad-typescript/README.md) | [spec](uruguay-cedula-de-identidad-typescript/spec/index.md) |
| Zig | [`uruguay-cedula-de-identidad-zig`](uruguay-cedula-de-identidad-zig/) | [README](uruguay-cedula-de-identidad-zig/README.md) | [spec](uruguay-cedula-de-identidad-zig/spec/index.md) |

## Privacy and security

A national identifier is personal data. Validate it at the point of entry, store it only where
needed, and keep it out of logs, URLs, analytics, and error messages. None of these packages log,
store, or transmit input, and their errors carry no part of the rejected value.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](../LICENSE.md).
