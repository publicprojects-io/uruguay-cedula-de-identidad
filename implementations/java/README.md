# uruguay-cedula-de-identidad-with-java

Validate the **Identity Card Number** of **Uruguay** — Cédula de Identidad (Uruguay) — in Java.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The Java twin of the Rust crate [`uruguay-cedula-de-identidad`](https://github.com/publicprojects-io/uruguay-cedula-de-identidad/tree/main/implementations/rust): same rules, same results.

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

Maven:

```xml
<dependency>
  <groupId>io.publicprojects</groupId>
  <artifactId>uruguay-cedula-de-identidad-with-java</artifactId>
  <version>0.1.1</version>
</dependency>
```

Gradle:

```kotlin
implementation("io.publicprojects:uruguay-cedula-de-identidad-with-java:0.1.1")
```

The package needs Java 17 or later. Its Java package is `io.publicprojects.uruguay_cedula_de_identidad` (the JPMS module has the same name), so it can be used alongside the other identifier packages of this family.

## Quick start

```java
import io.publicprojects.uruguay_cedula_de_identidad.UruguayCedulaDeIdentidad;

// A well-formed value passes.
UruguayCedulaDeIdentidad.validate("1.234.567-2"); // Optional.empty
UruguayCedulaDeIdentidad.isValid("1.234.567-2"); // true

// A malformed value fails with the rule it broke.
UruguayCedulaDeIdentidad.validate("\u00a7.234.567-2"); // Optional[CHARACTERS]
```

## Tutorial

### 1. Validate what the user typed

```java
import io.publicprojects.uruguay_cedula_de_identidad.UruguayCedulaDeIdentidad;
import io.publicprojects.uruguay_cedula_de_identidad.ErrorKind;
import io.publicprojects.uruguay_cedula_de_identidad.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

String typed = "1.234.567-2";
if (UruguayCedulaDeIdentidad.validate(typed).isEmpty()) {
    // Accept the value.
}
assertTrue(UruguayCedulaDeIdentidad.isValid(typed));
```

### 2. Tell the user what is wrong

```java
import io.publicprojects.uruguay_cedula_de_identidad.UruguayCedulaDeIdentidad;
import io.publicprojects.uruguay_cedula_de_identidad.ErrorKind;
import io.publicprojects.uruguay_cedula_de_identidad.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

java.util.function.Function<ErrorKind, String> message = error -> switch (error) {
        case CHARACTERS -> "This number contains characters that are not allowed.";
        case LENGTH -> "This number has the wrong number of characters.";
        case CHECKSUM -> "This number looks mistyped: its check digit does not match.";
        case DATE -> "The date of birth in this number is not a real date.";
        case STRUCTURE -> "This number does not follow the issuing rules.";
};

Optional<ErrorKind> error = UruguayCedulaDeIdentidad.validate("\u00a7.234.567-2");
assertEquals("This number contains characters that are not allowed.", error.map(message).orElse(""));
```

### 3. Keep the validated value

```java
import io.publicprojects.uruguay_cedula_de_identidad.UruguayCedulaDeIdentidad;
import io.publicprojects.uruguay_cedula_de_identidad.ErrorKind;
import io.publicprojects.uruguay_cedula_de_identidad.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

UruguayCedulaDeIdentidad id = UruguayCedulaDeIdentidad.parse("1.234.567-2");
assertEquals("12345672", id.value());
assertEquals("stored 8 characters", "stored " + id.value().length() + " characters");
```

### 4. Normalize before storing

```java
import io.publicprojects.uruguay_cedula_de_identidad.UruguayCedulaDeIdentidad;
import io.publicprojects.uruguay_cedula_de_identidad.ErrorKind;
import io.publicprojects.uruguay_cedula_de_identidad.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

assertEquals("12345672", UruguayCedulaDeIdentidad.compact("1.234.567-2"));
```

### 5. Check many values at once

```java
import io.publicprojects.uruguay_cedula_de_identidad.UruguayCedulaDeIdentidad;
import io.publicprojects.uruguay_cedula_de_identidad.ErrorKind;
import io.publicprojects.uruguay_cedula_de_identidad.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

List<String> inputs = List.of("1.234.567-2", "\u00a7.234.567-2", "");
List<String> accepted = inputs.stream().filter(UruguayCedulaDeIdentidad::isValid).toList();
assertEquals(List.of("1.234.567-2"), accepted);

long problems = inputs.stream().map(UruguayCedulaDeIdentidad::validate).filter(Optional::isPresent).count();
assertEquals(2, problems);
```

### 6. Catch an invalid value

```java
import io.publicprojects.uruguay_cedula_de_identidad.UruguayCedulaDeIdentidad;
import io.publicprojects.uruguay_cedula_de_identidad.ErrorKind;
import io.publicprojects.uruguay_cedula_de_identidad.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

IdentifierException thrown = assertThrows(IdentifierException.class, () -> UruguayCedulaDeIdentidad.parse("\u00a7.234.567-2"));
assertEquals(ErrorKind.CHARACTERS, thrown.kind());
assertTrue(UruguayCedulaDeIdentidad.tryParse("\u00a7.234.567-2").isEmpty());
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `1.234.567-2` | `Optional.empty()` |
| `1.234.567-3` | `Optional.of(ErrorKind.CHECKSUM)` |
| `1.234.56` | `Optional.of(ErrorKind.LENGTH)` |
| `1.234.56x-2` | `Optional.of(ErrorKind.CHARACTERS)` |
| `123.456-1` | `Optional.empty()` |
| `123.456-2` | `Optional.of(ErrorKind.CHECKSUM)` |
| `§.234.567-2` | `Optional.of(ErrorKind.CHARACTERS)` |

## Format

Six or seven digits plus a trailing check digit, written 1.234.567-2. The body is left-padded with zeros to seven digits, multiplied by the weights 2,9,8,7,6,3,4 and summed, and the check digit is the amount that brings the sum to the next multiple of 10 (0 when it already is one).

## Validation rules

Six or seven digits and a check digit: the digits, left-padded to seven, times 2 9 8 7 6 3 4, and 10 minus the sum modulo 10.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `ErrorKind.CHARACTERS` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `1.234.56x-2` |
| `ErrorKind.LENGTH` | too few or too many characters once separators are removed | `1.234.56` |
| `ErrorKind.CHECKSUM` | the check digit or check letter does not match the rest of the number, which usually means a typing mistake | `1.234.567-3` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `UruguayCedulaDeIdentidad.validate(String) : Optional<ErrorKind>` | Check a value; on failure, name the rule it broke. |
| `UruguayCedulaDeIdentidad.isValid(String) : boolean` | Check a value when only yes or no matters. |
| `UruguayCedulaDeIdentidad.compact(String) : String` | The normalized form that is validated and stored. |
| `UruguayCedulaDeIdentidad` | A validated value: `parse` (throws), `tryParse` (returns `Optional`), `value`, `toString`, `equals`, `hashCode`, `compareTo`. |
| `ErrorKind` | `CHARACTERS`, `LENGTH`, `CHECKSUM`, `DATE`, `STRUCTURE`; `description()` gives a fixed description. |
| `IdentifierException` | Thrown by `parse`; `kind()` names the rule. Extends `IllegalArgumentException`. |

A null string is a programming error, not invalid data: every method throws `NullPointerException` for it. Full documentation is in the Javadoc.

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the Javadoc and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Compiled with `-Xlint:all -Werror`; the class is final and immutable.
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
mvn verify        # compile with all lint warnings as errors, then run the tests
mvn javadoc:javadoc
```

## References

- [Cédula de identidad](https://en.wikipedia.org/wiki/C%C3%A9dula_de_identidad)
- [Specification](spec/index.md)
- Lily Design System `uruguay-cedula-de-identidad-input` and `uruguay-cedula-de-identidad-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
