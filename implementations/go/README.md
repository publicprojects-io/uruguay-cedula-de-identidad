# uruguay-cedula-de-identidad-with-go

Validate the **Identity Card Number** of **Uruguay** — Cédula de Identidad (Uruguay) — in Go.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The Go twin of the Rust crate [`uruguay-cedula-de-identidad`](https://github.com/publicprojects-io/uruguay-cedula-de-identidad/tree/main/implementations/rust): same rules, same results.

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
go get github.com/publicprojects-io/uruguay-cedula-de-identidad/implementations/go
```

The module needs Go 1.22 or later. Import it as `uruguay_cedula_de_identidad "github.com/publicprojects-io/uruguay-cedula-de-identidad/implementations/go"`.

## Quick start

```go
// A well-formed value passes.
uruguay_cedula_de_identidad.Validate("1.234.567-2") // nil
uruguay_cedula_de_identidad.IsValid("1.234.567-2") // true

// A malformed value fails with the rule it broke.
errors.Is(uruguay_cedula_de_identidad.Validate("§.234.567-2"), uruguay_cedula_de_identidad.Characters) // true
```

## Tutorial

### 1. Validate what the user typed

```go
package main

import (
	"fmt"

	uruguay_cedula_de_identidad "github.com/publicprojects-io/uruguay-cedula-de-identidad/implementations/go"
)

func main() {
	typed := "1.234.567-2"
	if err := uruguay_cedula_de_identidad.Validate(typed); err == nil {
		// Accept the value.
		fmt.Println("accepted")
	}
	// Output:
	// accepted
}
```

### 2. Tell the user what is wrong

```go
package main

import (
	"errors"
	"fmt"

	uruguay_cedula_de_identidad "github.com/publicprojects-io/uruguay-cedula-de-identidad/implementations/go"
)

func main() {
	message := func(err error) string {
		switch {
		case errors.Is(err, uruguay_cedula_de_identidad.Characters):
			return "This number contains characters that are not allowed."
		case errors.Is(err, uruguay_cedula_de_identidad.Length):
			return "This number has the wrong number of characters."
		case errors.Is(err, uruguay_cedula_de_identidad.Checksum):
			return "This number looks mistyped: its check digit does not match."
		case errors.Is(err, uruguay_cedula_de_identidad.Date):
			return "The date of birth in this number is not a real date."
		case errors.Is(err, uruguay_cedula_de_identidad.Structure):
			return "This number does not follow the issuing rules."
		}
		return "This number is not valid."
	}

	fmt.Println(message(uruguay_cedula_de_identidad.Validate("§.234.567-2")))
	// Output:
	// This number contains characters that are not allowed.
}
```

### 3. Keep the validated value

```go
package main

import (
	"fmt"

	uruguay_cedula_de_identidad "github.com/publicprojects-io/uruguay-cedula-de-identidad/implementations/go"
)

func main() {
	id, err := uruguay_cedula_de_identidad.Parse("1.234.567-2")
	if err != nil {
		panic(err)
	}
	fmt.Println(id)
	fmt.Printf("stored %d characters\n", len(id.String()))
	// Output:
	// 12345672
	// stored 8 characters
}
```

### 4. Normalize before storing

```go
package main

import (
	"fmt"

	uruguay_cedula_de_identidad "github.com/publicprojects-io/uruguay-cedula-de-identidad/implementations/go"
)

func main() {
	fmt.Println(uruguay_cedula_de_identidad.Compact("1.234.567-2"))
	// Output:
	// 12345672
}
```

### 5. Check many values at once

```go
package main

import (
	"fmt"

	uruguay_cedula_de_identidad "github.com/publicprojects-io/uruguay-cedula-de-identidad/implementations/go"
)

func main() {
	inputs := []string{"1.234.567-2", "§.234.567-2", ""}
	var accepted []string
	problems := 0
	for _, value := range inputs {
		if uruguay_cedula_de_identidad.IsValid(value) {
			accepted = append(accepted, value)
		} else {
			problems++
		}
	}
	fmt.Println(len(accepted), problems)
	// Output:
	// 1 2
}
```

### 6. Catch an invalid value

```go
package main

import (
	"errors"
	"fmt"

	uruguay_cedula_de_identidad "github.com/publicprojects-io/uruguay-cedula-de-identidad/implementations/go"
)

func main() {
	_, err := uruguay_cedula_de_identidad.Parse("§.234.567-2")
	var kind uruguay_cedula_de_identidad.ErrorKind
	fmt.Println(errors.As(err, &kind), kind == uruguay_cedula_de_identidad.Characters)
	fmt.Println(err)
	// Output:
	// true true
	// characters that cannot appear in this identifier
}
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `1.234.567-2` | `nil` |
| `1.234.567-3` | `uruguay_cedula_de_identidad.Checksum` |
| `1.234.56` | `uruguay_cedula_de_identidad.Length` |
| `1.234.56x-2` | `uruguay_cedula_de_identidad.Characters` |
| `123.456-1` | `nil` |
| `123.456-2` | `uruguay_cedula_de_identidad.Checksum` |
| `§.234.567-2` | `uruguay_cedula_de_identidad.Characters` |

## Format

Six or seven digits plus a trailing check digit, written 1.234.567-2. The body is left-padded with zeros to seven digits, multiplied by the weights 2,9,8,7,6,3,4 and summed, and the check digit is the amount that brings the sum to the next multiple of 10 (0 when it already is one).

## Validation rules

Six or seven digits and a check digit: the digits, left-padded to seven, times 2 9 8 7 6 3 4, and 10 minus the sum modulo 10.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `Characters` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `1.234.56x-2` |
| `Length` | too few or too many characters once separators are removed | `1.234.56` |
| `Checksum` | the check digit or check letter does not match the rest of the number, which usually means a typing mistake | `1.234.567-3` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `Validate(value string) error` | Check a value; on failure, return the `ErrorKind` of the rule it broke. |
| `IsValid(value string) bool` | Check a value when only yes or no matters. |
| `Compact(value string) string` | The normalized form that is validated and stored. |
| `UruguayCedulaDeIdentidad` | A validated value: `Parse` (returns an error), `String`, `MarshalText`, `UnmarshalText`; comparable with `==`. |
| `ErrorKind` | `Characters`, `Length`, `Checksum`, `Date`, `Structure`; implements `error`, so `errors.Is` and `errors.As` work. |

Every exported function is total over strings: none panics. Full documentation is in the Go doc comments (`go doc`).

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the Go doc comments and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** `go vet` clean; byte-level ASCII tests, as the Rust crate's.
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
go test ./...   # unit tests, worked examples and the README examples
go vet ./...
```

## References

- [Cédula de identidad](https://en.wikipedia.org/wiki/C%C3%A9dula_de_identidad)
- [Specification](spec/index.md)
- Lily Design System `uruguay-cedula-de-identidad-input` and `uruguay-cedula-de-identidad-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
