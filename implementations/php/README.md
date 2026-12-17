# uruguay-cedula-de-identidad-with-php

Validate the **Identity Card Number** of **Uruguay** — Cédula de Identidad (Uruguay) — in PHP.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The PHP twin of the Rust crate [`uruguay-cedula-de-identidad`](https://github.com/publicprojects-io/uruguay-cedula-de-identidad/tree/main/implementations/rust): same rules, same results.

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
composer require publicprojects/uruguay-cedula-de-identidad-with-php
```

The package needs PHP 8.1 or later and no extension beyond the core. Its namespace is `PublicProjects\UruguayCedulaDeIdentidad`, so it can be used alongside the other identifier packages of this family.

## Quick start

```php
use PublicProjects\UruguayCedulaDeIdentidad\UruguayCedulaDeIdentidad;

// A well-formed value passes.
UruguayCedulaDeIdentidad::validate('1.234.567-2'); // null
UruguayCedulaDeIdentidad::isValid('1.234.567-2'); // true

// A malformed value fails with the rule it broke.
UruguayCedulaDeIdentidad::validate('§.234.567-2'); // ErrorKind::Characters
```

## Tutorial

### 1. Validate what the user typed

```php
use PublicProjects\UruguayCedulaDeIdentidad\UruguayCedulaDeIdentidad;

$typed = '1.234.567-2';
if (UruguayCedulaDeIdentidad::validate($typed) === null) {
    // Accept the value.
    echo "accepted\n";
}

// Prints:
// accepted
```

### 2. Tell the user what is wrong

```php
use PublicProjects\UruguayCedulaDeIdentidad\UruguayCedulaDeIdentidad;
use PublicProjects\UruguayCedulaDeIdentidad\ErrorKind;

$message = fn (ErrorKind $error): string => match ($error) {
    ErrorKind::Characters => 'This number contains characters that are not allowed.',
    ErrorKind::Length => 'This number has the wrong number of characters.',
    ErrorKind::Checksum => 'This number looks mistyped: its check digit does not match.',
    ErrorKind::Date => 'The date of birth in this number is not a real date.',
    ErrorKind::Structure => 'This number does not follow the issuing rules.',
};

$error = UruguayCedulaDeIdentidad::validate('§.234.567-2');
if ($error !== null) {
    echo $message($error), "\n";
}

// Prints:
// This number contains characters that are not allowed.
```

### 3. Keep the validated value

```php
use PublicProjects\UruguayCedulaDeIdentidad\UruguayCedulaDeIdentidad;

$id = UruguayCedulaDeIdentidad::parse('1.234.567-2');
echo $id, "\n";
echo 'stored ', strlen($id->value()), " characters\n";

// Prints:
// 12345672
// stored 8 characters
```

### 4. Normalize before storing

```php
use PublicProjects\UruguayCedulaDeIdentidad\UruguayCedulaDeIdentidad;

echo UruguayCedulaDeIdentidad::compact('1.234.567-2'), "\n";

// Prints:
// 12345672
```

### 5. Check many values at once

```php
use PublicProjects\UruguayCedulaDeIdentidad\UruguayCedulaDeIdentidad;

$inputs = ['1.234.567-2', '§.234.567-2', ''];
$accepted = array_values(array_filter($inputs, UruguayCedulaDeIdentidad::isValid(...)));
$problems = count($inputs) - count($accepted);
echo count($accepted), ' ', $problems, "\n";

// Prints:
// 1 2
```

### 6. Catch an invalid value

```php
use PublicProjects\UruguayCedulaDeIdentidad\UruguayCedulaDeIdentidad;
use PublicProjects\UruguayCedulaDeIdentidad\IdentifierException;

try {
    UruguayCedulaDeIdentidad::parse('§.234.567-2');
} catch (IdentifierException $e) {
    echo $e->kind()->name, "\n";
    echo $e->getMessage(), "\n";
}
echo UruguayCedulaDeIdentidad::tryParse('§.234.567-2') === null ? 'null' : 'parsed', "\n";

// Prints:
// Characters
// characters that cannot appear in this identifier
// null
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `1.234.567-2` | `null` |
| `1.234.567-3` | `ErrorKind::Checksum` |
| `1.234.56` | `ErrorKind::Length` |
| `1.234.56x-2` | `ErrorKind::Characters` |
| `123.456-1` | `null` |
| `123.456-2` | `ErrorKind::Checksum` |
| `§.234.567-2` | `ErrorKind::Characters` |

## Format

Six or seven digits plus a trailing check digit, written 1.234.567-2. The body is left-padded with zeros to seven digits, multiplied by the weights 2,9,8,7,6,3,4 and summed, and the check digit is the amount that brings the sum to the next multiple of 10 (0 when it already is one).

## Validation rules

Six or seven digits and a check digit: the digits, left-padded to seven, times 2 9 8 7 6 3 4, and 10 minus the sum modulo 10.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `ErrorKind::Characters` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `1.234.56x-2` |
| `ErrorKind::Length` | too few or too many characters once separators are removed | `1.234.56` |
| `ErrorKind::Checksum` | the check digit or check letter does not match the rest of the number, which usually means a typing mistake | `1.234.567-3` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `UruguayCedulaDeIdentidad::validate(string $value): ?ErrorKind` | Check a value; on failure, name the rule it broke. |
| `UruguayCedulaDeIdentidad::isValid(string $value): bool` | Check a value when only yes or no matters. |
| `UruguayCedulaDeIdentidad::compact(string $value): string` | The normalized form that is validated and stored. |
| `UruguayCedulaDeIdentidad` | A validated value: `parse` (throws), `tryParse` (returns `null`), `value`, `__toString`, `equals`, `jsonSerialize`. |
| `ErrorKind` | A string-backed enum: `Characters`, `Length`, `Checksum`, `Date`, `Structure`; `description()` gives a fixed description. |
| `IdentifierException` | Thrown by `parse`; `kind()` names the rule. Extends `InvalidArgumentException`. |

Every method takes a `string` under `declare(strict_types=1)`; a non-string is a `TypeError`, not invalid data. Full documentation is in the PHPDoc comments.

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the PHPDoc and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** `declare(strict_types=1)` in every file; checked by PHPStan at its highest level; the class is final and immutable.
- **Bytes, like Rust.** PHP strings are bytes, as Rust's are, so the validator reads them byte by byte with ASCII-only tests; no `mbstring` needed.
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
composer install
vendor/bin/phpunit   # unit tests, worked examples and the README examples
```

## References

- [Cédula de identidad](https://en.wikipedia.org/wiki/C%C3%A9dula_de_identidad)
- [Specification](spec/index.md)
- Lily Design System `uruguay-cedula-de-identidad-input` and `uruguay-cedula-de-identidad-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
