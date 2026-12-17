# uruguay-cedula-de-identidad-with-swift

Validate the **Identity Card Number** of **Uruguay** — Cédula de Identidad (Uruguay) — in Swift.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The Swift twin of the Rust crate [`uruguay-cedula-de-identidad`](https://github.com/publicprojects-io/uruguay-cedula-de-identidad/tree/main/implementations/rust): same rules, same results.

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

Swift Package Manager, in `Package.swift`:

```swift
dependencies: [
    .package(url: "https://github.com/publicprojects-io/uruguay-cedula-de-identidad.git", from: "0.1.0"),
],
targets: [
    .target(name: "MyApp", dependencies: [
        .product(name: "PublicProjectsUruguayCedulaDeIdentidad", package: "uruguay-cedula-de-identidad-with-swift"),
    ]),
]
```

The package needs Swift 5.9 or later and imports nothing, not even Foundation, so it builds on macOS 10.15+, iOS 13+, tvOS 13+, watchOS 6+, Linux and Windows. Import it as `import PublicProjectsUruguayCedulaDeIdentidad`; the module is named `PublicProjectsUruguayCedulaDeIdentidad` and the type `UruguayCedulaDeIdentidad`, so they never shadow each other, and it can be used alongside the other identifier packages of this family.

## Quick start

```swift
import PublicProjectsUruguayCedulaDeIdentidad

// A well-formed value passes.
UruguayCedulaDeIdentidad.validate("1.234.567-2") // nil
UruguayCedulaDeIdentidad.isValid("1.234.567-2") // true

// A malformed value fails with the rule it broke.
UruguayCedulaDeIdentidad.validate("§.234.567-2") == .characters // true
```

## Tutorial

### 1. Validate what the user typed

```swift
import PublicProjectsUruguayCedulaDeIdentidad

let typed = "1.234.567-2"
if UruguayCedulaDeIdentidad.validate(typed) == nil {
    // Accept the value.
    print("accepted")
}
// Prints:
// accepted
```

### 2. Tell the user what is wrong

```swift
import PublicProjectsUruguayCedulaDeIdentidad

func message(_ error: ErrorKind) -> String {
    switch error {
    case .characters:
        return "This number contains characters that are not allowed."
    case .length:
        return "This number has the wrong number of characters."
    case .checksum:
        return "This number looks mistyped: its check digit does not match."
    case .date:
        return "The date of birth in this number is not a real date."
    case .structure:
        return "This number does not follow the issuing rules."
    }
}

if let error = UruguayCedulaDeIdentidad.validate("§.234.567-2") {
    print(message(error))
}
// Prints:
// This number contains characters that are not allowed.
```

### 3. Keep the validated value

```swift
import PublicProjectsUruguayCedulaDeIdentidad

let id = try UruguayCedulaDeIdentidad.parse("1.234.567-2")
print(id)
print("stored \(id.value.count) characters")
// Prints:
// 12345672
// stored 8 characters
```

### 4. Normalize before storing

```swift
import PublicProjectsUruguayCedulaDeIdentidad

print(UruguayCedulaDeIdentidad.compact("1.234.567-2"))
// Prints:
// 12345672
```

### 5. Check many values at once

```swift
import PublicProjectsUruguayCedulaDeIdentidad

let inputs = ["1.234.567-2", "§.234.567-2", ""]
let accepted = inputs.filter { UruguayCedulaDeIdentidad.isValid($0) }
print(accepted.count, inputs.count - accepted.count)
// Prints:
// 1 2
```

### 6. Catch an invalid value

```swift
import PublicProjectsUruguayCedulaDeIdentidad

do {
    _ = try UruguayCedulaDeIdentidad.parse("§.234.567-2")
} catch {
    print(error as? ErrorKind == .characters)
    print(error)
}
// Prints:
// true
// characters that cannot appear in this identifier
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `1.234.567-2` | `nil` |
| `1.234.567-3` | `.checksum` |
| `1.234.56` | `.length` |
| `1.234.56x-2` | `.characters` |
| `123.456-1` | `nil` |
| `123.456-2` | `.checksum` |
| `§.234.567-2` | `.characters` |

## Format

Six or seven digits plus a trailing check digit, written 1.234.567-2. The body is left-padded with zeros to seven digits, multiplied by the weights 2,9,8,7,6,3,4 and summed, and the check digit is the amount that brings the sum to the next multiple of 10 (0 when it already is one).

## Validation rules

Six or seven digits and a check digit: the digits, left-padded to seven, times 2 9 8 7 6 3 4, and 10 minus the sum modulo 10.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `.characters` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `1.234.56x-2` |
| `.length` | too few or too many characters once separators are removed | `1.234.56` |
| `.checksum` | the check digit or check letter does not match the rest of the number, which usually means a typing mistake | `1.234.567-3` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `UruguayCedulaDeIdentidad.validate(_ value: String) -> ErrorKind?` | Check a value; `nil` when valid, otherwise the rule it broke. |
| `UruguayCedulaDeIdentidad.isValid(_ value: String) -> Bool` | Check a value when only yes or no matters. |
| `UruguayCedulaDeIdentidad.compact(_ value: String) -> String` | The normalized form that is validated and stored. |
| `UruguayCedulaDeIdentidad.parse(_ value: String) throws -> UruguayCedulaDeIdentidad` | Validate and keep the value; throws the `ErrorKind`. |
| `UruguayCedulaDeIdentidad.init?(_ description: String)` | Validate and keep the value, or `nil` (`LosslessStringConvertible`). |
| `UruguayCedulaDeIdentidad` | A validated value: `value` and `description` give the compact form; `Hashable`, `Comparable`, `Sendable`, `Codable` (a single string, validated when decoded). |
| `ErrorKind` | `.characters`, `.length`, `.checksum`, `.date`, `.structure`; an `Error`, `CaseIterable` and `Sendable` enum whose `rawValue` is the Rust variant name and whose `description` is the fixed message. |

Every function is total over strings: none traps or throws anything but an `ErrorKind`. Full documentation is in the Swift doc comments (Quick Help, DocC).

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the Swift doc comments and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Builds with `-warnings-as-errors`; no Foundation, no dependencies.
- **Bytes, not grapheme clusters.** Rules run on the UTF-8 bytes of the string, exactly as the Rust crate's do, so canonical equivalence and grapheme clustering never change a result; equality, hashing and ordering of values compare bytes too.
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
swift build -Xswiftc -warnings-as-errors
swift test   # unit tests, worked examples and the README examples
```

## References

- [Cédula de identidad](https://en.wikipedia.org/wiki/C%C3%A9dula_de_identidad)
- [Specification](spec/index.md)
- Lily Design System `uruguay-cedula-de-identidad-input` and `uruguay-cedula-de-identidad-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
