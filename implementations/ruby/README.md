# uruguay-cedula-de-identidad-with-ruby

Validate the **Identity Card Number** of **Uruguay** — Cédula de Identidad (Uruguay) — in Ruby.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The Ruby twin of the Rust crate [`uruguay-cedula-de-identidad`](https://github.com/publicprojects-io/uruguay-cedula-de-identidad/tree/main/implementations/rust): same rules, same results.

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
gem install publicprojects-uruguay-cedula-de-identidad
```

Or in a Gemfile:

```ruby
gem "publicprojects-uruguay-cedula-de-identidad"
```

The gem needs Ruby 3.0 or later and has no dependencies. Load it with `require "publicprojects/uruguay_cedula_de_identidad"`; everything lives in the module `PublicProjects::UruguayCedulaDeIdentidad`, so gems of this family can be loaded together.

## Quick start

```ruby
require "publicprojects/uruguay_cedula_de_identidad"

# A well-formed value passes.
PublicProjects::UruguayCedulaDeIdentidad.validate("1.234.567-2") # => nil
PublicProjects::UruguayCedulaDeIdentidad.valid?("1.234.567-2") # => true

# A malformed value fails with the rule it broke.
PublicProjects::UruguayCedulaDeIdentidad.validate("§.234.567-2") # => :characters
```

## Tutorial

### 1. Validate what the user typed

```ruby
require "publicprojects/uruguay_cedula_de_identidad"

typed = "1.234.567-2"
PublicProjects::UruguayCedulaDeIdentidad.validate(typed) # => nil
PublicProjects::UruguayCedulaDeIdentidad.valid?(typed) # => true
```

### 2. Tell the user what is wrong

```ruby
require "publicprojects/uruguay_cedula_de_identidad"

messages = {
  characters: "This number contains characters that are not allowed.",
  length: "This number has the wrong number of characters.",
  checksum: "This number looks mistyped: its check digit does not match.",
  date: "The date of birth in this number is not a real date.",
  structure: "This number does not follow the issuing rules."
}

error = PublicProjects::UruguayCedulaDeIdentidad.validate("§.234.567-2")
error # => :characters
messages.fetch(error) # => "This number contains characters that are not allowed."
```

### 3. Keep the validated value

```ruby
require "publicprojects/uruguay_cedula_de_identidad"

number = PublicProjects::UruguayCedulaDeIdentidad::Identifier.parse("1.234.567-2")
number.value # => "12345672"
number.to_s # => "12345672"
"stored #{number.value.length} characters" # => "stored 8 characters"
```

### 4. Normalize before storing

```ruby
require "publicprojects/uruguay_cedula_de_identidad"

PublicProjects::UruguayCedulaDeIdentidad.compact("1.234.567-2") # => "12345672"
```

### 5. Check many values at once

```ruby
require "publicprojects/uruguay_cedula_de_identidad"

inputs = ["1.234.567-2", "§.234.567-2", ""]
inputs.select { |value| PublicProjects::UruguayCedulaDeIdentidad.valid?(value) } # => ["1.234.567-2"]
inputs.count { |value| PublicProjects::UruguayCedulaDeIdentidad.validate(value) } # => 2
```

### 6. Catch an invalid value

```ruby
require "publicprojects/uruguay_cedula_de_identidad"

error =
  begin
    PublicProjects::UruguayCedulaDeIdentidad::Identifier.parse("§.234.567-2")
  rescue PublicProjects::UruguayCedulaDeIdentidad::Error => e
    e
  end
error.kind # => :characters
error.message # => "characters that cannot appear in this identifier"
PublicProjects::UruguayCedulaDeIdentidad.describe(:characters) # => "characters that cannot appear in this identifier"

PublicProjects::UruguayCedulaDeIdentidad::Identifier.try_parse("§.234.567-2") # => nil
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `1.234.567-2` | `nil` |
| `1.234.567-3` | `:checksum` |
| `1.234.56` | `:length` |
| `1.234.56x-2` | `:characters` |
| `123.456-1` | `nil` |
| `123.456-2` | `:checksum` |
| `§.234.567-2` | `:characters` |

## Format

Six or seven digits plus a trailing check digit, written 1.234.567-2. The body is left-padded with zeros to seven digits, multiplied by the weights 2,9,8,7,6,3,4 and summed, and the check digit is the amount that brings the sum to the next multiple of 10 (0 when it already is one).

## Validation rules

Six or seven digits and a check digit: the digits, left-padded to seven, times 2 9 8 7 6 3 4, and 10 minus the sum modulo 10.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `:characters` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `1.234.56x-2` |
| `:length` | too few or too many characters once separators are removed | `1.234.56` |
| `:checksum` | the check digit or check letter does not match the rest of the number, which usually means a typing mistake | `1.234.567-3` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `PublicProjects::UruguayCedulaDeIdentidad.validate(value) -> Symbol or nil` | Check a value; on failure, name the rule it broke. |
| `PublicProjects::UruguayCedulaDeIdentidad.valid?(value) -> true or false` | Check a value when only yes or no matters. |
| `PublicProjects::UruguayCedulaDeIdentidad.compact(value) -> String` | The normalized form that is validated and stored. |
| `PublicProjects::UruguayCedulaDeIdentidad.describe(kind) -> String` | A fixed description of an error kind. |
| `PublicProjects::UruguayCedulaDeIdentidad::Identifier` | A validated, frozen value: `.parse(value)` or `.new(value)` (raise `Error`), `.try_parse(value)` (returns `nil`), `#value`, `#to_s`; `==`, `eql?`, `hash` and `<=>` use the compact form. |
| `PublicProjects::UruguayCedulaDeIdentidad::Error` | Raised by `parse`; `#kind` names the rule (`:characters`, `:length`, `:checksum`, `:date`, `:structure`). Subclass of `ArgumentError`. |
| `PublicProjects::UruguayCedulaDeIdentidad::KINDS` | The five error kinds, in order. |

A value that is not a `String` is a programming error, not invalid data: every function raises `TypeError` for it. Input is read as UTF-8: a string in another encoding is converted, and invalid bytes never raise (they are reported as `:characters` like any other character outside the scheme). Full documentation is in the YARD comments (`yard doc`).

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the YARD documentation comments and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Warning-free under `ruby -w`; frozen string literals; ASCII-only character tests (explicit ranges such as `[0-9]`, never `[[:digit:]]`, which accepts other scripts), as the Rust crate's byte tests.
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
rake test               # unit tests, worked examples and the README examples
ruby -wc lib/**/*.rb     # syntax and warnings
gem build *.gemspec
```

## References

- [Cédula de identidad](https://en.wikipedia.org/wiki/C%C3%A9dula_de_identidad)
- [Specification](spec/index.md)
- Lily Design System `uruguay-cedula-de-identidad-input` and `uruguay-cedula-de-identidad-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
