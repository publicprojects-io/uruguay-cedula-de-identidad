---
title: "Format: Identity Card Number (Uruguay)"
identifier: uruguay-cedula-de-identidad
version: 0.1.0
status: accepted
---

# Format: Identity Card Number (Uruguay)

## Written format

Six or seven digits plus a trailing check digit, written 1.234.567-2. The body is left-padded with zeros to seven digits, multiplied by the weights 2,9,8,7,6,3,4 and summed, and the check digit is the amount that brings the sum to the next multiple of 10 (0 when it already is one).

## Rules in brief

Six or seven digits and a check digit: the digits, left-padded to seven, times 2 9 8 7 6 3 4, and 10 minus the sum modulo 10.

The rules are defined exactly, and in order, in [algorithm.md](algorithm.md).

## Normalization

`compact(value)` returns the form that is validated and stored.

The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.

Precisely: every space (U+0020), full stop `.`, hyphen-minus `-` and solidus `/` is removed, wherever it appears; every other character, including other whitespace, letters of any case and non-ASCII characters, is kept in order. See [`strip_separators`](algorithm.md#strip_separators).

`compact` is total (it returns for every string and never fails) and idempotent
(`compact(compact(x)) == compact(x)`). It decides nothing: whether the value is acceptable is
decided by `validate`, which reads `compact(value)`.

| Example | Input | `compact(input)` |
|---|---|---|
| [CV-1](test-vectors.md#cv-1) | `1.234.567-2` | `12345672` |
| [CV-2](test-vectors.md#cv-2) | `1.234.567-3` | `12345673` |
| [CV-3](test-vectors.md#cv-3) | `1.234.56` | `123456` |
| [CV-4](test-vectors.md#cv-4) | `1.234.56x-2` | `123456x2` |
| [CV-5](test-vectors.md#cv-5) | `123.456-1` | `1234561` |
| [CV-6](test-vectors.md#cv-6) | `123.456-2` | `1234562` |

## Example

`1.234.567-2` is valid; its compact form is `12345672`.
