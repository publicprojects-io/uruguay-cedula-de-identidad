# PublicProjects.UruguayCedulaDeIdentidad

Validate the **Identity Card Number** of **Uruguay** — Cédula de Identidad (Uruguay) — in C#.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The C# twin of the Rust crate [`uruguay-cedula-de-identidad`](https://github.com/publicprojects-io/uruguay-cedula-de-identidad/tree/main/implementations/rust): same rules, same results.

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

```sh
dotnet add package PublicProjects.UruguayCedulaDeIdentidad
```

The package targets .NET 8 or later. Everything is in the `PublicProjects` namespace, under names unique to this identifier, so it can be used alongside the other identifier packages of this family.

## Quick start

```csharp
using PublicProjects;

// A well-formed value passes.
UruguayCedulaDeIdentidad.Validate("1.234.567-2"); // null
UruguayCedulaDeIdentidad.IsValid("1.234.567-2"); // true

// A malformed value fails with the rule it broke.
UruguayCedulaDeIdentidad.Validate("\u00a7.234.567-2"); // UruguayCedulaDeIdentidadError.Characters
```

## Tutorial

### 1. Validate what the user typed

```csharp
using PublicProjects;
using Xunit;

var typed = "1.234.567-2";
if (UruguayCedulaDeIdentidad.Validate(typed) is null)
{
    // Accept the value.
}
Assert.True(UruguayCedulaDeIdentidad.IsValid(typed));
```

### 2. Tell the user what is wrong

```csharp
using PublicProjects;
using Xunit;

static string Message(UruguayCedulaDeIdentidadError error) => error switch
{
        UruguayCedulaDeIdentidadError.Characters => "This number contains characters that are not allowed.",
        UruguayCedulaDeIdentidadError.Length => "This number has the wrong number of characters.",
        UruguayCedulaDeIdentidadError.Checksum => "This number looks mistyped: its check digit does not match.",
        UruguayCedulaDeIdentidadError.Date => "The date of birth in this number is not a real date.",
        UruguayCedulaDeIdentidadError.Structure => "This number does not follow the issuing rules.",
    _ => "This number is not valid.",
};

var error = UruguayCedulaDeIdentidad.Validate("\u00a7.234.567-2");
Assert.Equal("This number contains characters that are not allowed.", error is { } e ? Message(e) : "");
```

### 3. Keep the validated value

```csharp
using PublicProjects;
using Xunit;

static string Record(UruguayCedulaDeIdentidad id) => $"stored {id.Value.Length} characters";

var id = UruguayCedulaDeIdentidad.Parse("1.234.567-2");
Assert.Equal("12345672", id.Value);
Assert.Equal("stored 8 characters", Record(id));
```

### 4. Normalize before storing

```csharp
using PublicProjects;
using Xunit;

Assert.Equal("12345672", UruguayCedulaDeIdentidad.Compact("1.234.567-2"));
```

### 5. Check many values at once

```csharp
using PublicProjects;
using Xunit;

string[] inputs = ["1.234.567-2", "\u00a7.234.567-2", ""];
var accepted = inputs.Where(UruguayCedulaDeIdentidad.IsValid).ToArray();
Assert.Equal(new[] { "1.234.567-2" }, accepted);

var problems = inputs.Select(UruguayCedulaDeIdentidad.Validate).Where(error => error is not null).ToArray();
Assert.Equal(2, problems.Length);
```

### 6. Catch an invalid value

```csharp
using PublicProjects;
using Xunit;

var thrown = Assert.Throws<UruguayCedulaDeIdentidadException>(() => UruguayCedulaDeIdentidad.Parse("\u00a7.234.567-2"));
Assert.Equal(UruguayCedulaDeIdentidadError.Characters, thrown.Error);
Assert.False(UruguayCedulaDeIdentidad.TryParse("\u00a7.234.567-2", out _));
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `1.234.567-2` | `null` |
| `1.234.567-3` | `UruguayCedulaDeIdentidadError.Checksum` |
| `1.234.56` | `UruguayCedulaDeIdentidadError.Length` |
| `1.234.56x-2` | `UruguayCedulaDeIdentidadError.Characters` |
| `123.456-1` | `null` |
| `123.456-2` | `UruguayCedulaDeIdentidadError.Checksum` |
| `§.234.567-2` | `UruguayCedulaDeIdentidadError.Characters` |

## Format

Six or seven digits plus a trailing check digit, written 1.234.567-2. The body is left-padded with zeros to seven digits, multiplied by the weights 2,9,8,7,6,3,4 and summed, and the check digit is the amount that brings the sum to the next multiple of 10 (0 when it already is one).

## Validation rules

Six or seven digits and a check digit: the digits, left-padded to seven, times 2 9 8 7 6 3 4, and 10 minus the sum modulo 10.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `UruguayCedulaDeIdentidadError.Characters` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `1.234.56x-2` |
| `UruguayCedulaDeIdentidadError.Length` | too few or too many characters once separators are removed | `1.234.56` |
| `UruguayCedulaDeIdentidadError.Checksum` | the check digit or check letter does not match the rest of the number, which usually means a typing mistake | `1.234.567-3` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `UruguayCedulaDeIdentidad.Validate(string) : UruguayCedulaDeIdentidadError?` | Check a value; on failure, name the rule it broke. |
| `UruguayCedulaDeIdentidad.IsValid(string?) : bool` | Check a value when only yes or no matters. |
| `UruguayCedulaDeIdentidad.Compact(string) : string` | The normalized form that is validated and stored. |
| `UruguayCedulaDeIdentidad` | A validated value: `Parse` (throws), `TryParse`, `Value`, `ToString`, equality; implements `IParsable`. |
| `UruguayCedulaDeIdentidadError` | `Characters`, `Length`, `Checksum`, `Date`, `Structure`. |
| `UruguayCedulaDeIdentidad.Describe(UruguayCedulaDeIdentidadError) : string` | A fixed description of each error kind. |
| `UruguayCedulaDeIdentidadException` | Thrown by `Parse`; `Error` names the rule. Extends `FormatException`. |

A null string is a programming error, not invalid data: `Validate`, `Compact` and `Parse` throw `ArgumentNullException`, while `IsValid` and `TryParse` return false. Full documentation is in the XML documentation comments.

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the XML documentation and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Nullable reference types, warnings as errors, and the recommended .NET analyzers; trimming- and AOT-compatible.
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
dotnet test     # unit tests, worked examples and the README examples
dotnet pack -c Release
```

## References

- [Cédula de identidad](https://en.wikipedia.org/wiki/C%C3%A9dula_de_identidad)
- [Specification](spec/index.md)
- Lily Design System `uruguay-cedula-de-identidad-input` and `uruguay-cedula-de-identidad-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
