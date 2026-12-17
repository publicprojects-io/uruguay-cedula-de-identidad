## Steps

The input `s` is the compact form of the value (see [Normalization](format.md#normalization)).

1. **Characters and length.** `check_digits(s, [7, 8])`: every character of `s` must be an
   ASCII digit (an empty `s` fails too), else report `Characters`; `len(s)` must be 7 or 8, else
   report `Length`.
2. **Check digit.** Let `body = digits_of(s[0..len(s) - 1])` (six or seven digits). If it has
   fewer than seven digits, prepend zeros until it has seven. The check is
   `(10 - weighted_sum(body, [2, 9, 8, 7, 6, 3, 4]) mod 10) mod 10`. It must equal the value of
   the last digit `number(s[len(s) - 1..])`, else report `Checksum`.
3. Accept.

## Pseudocode

```text
function validate_compact(s):
    check_digits(s, [7, 8])                    # Characters, Length
    body = digits_of(s[0..len(s) - 1])
    while len(body) < 7:
        insert 0 at the front of body
    check = (10 - (weighted_sum(body, [2, 9, 8, 7, 6, 3, 4]) mod 10)) mod 10
    if check != number(s[len(s) - 1..]):
        report Checksum                        # Checksum
    accept
```

## Notes

- Non-ASCII input: a non-ASCII character is never a digit, so it fails step 1 and is always
  reported as `Characters`.
- A seven-digit `s` (six-digit body) is checked exactly as the eight-digit `0` + `s`.
- Worked example: `1.234.567-2` compacts to `12345672`; 1·2 + 2·9 + 3·8 + 4·7 + 5·6 + 6·3 + 7·4
  = 148; (10 - 8) mod 10 = 2, matching the last digit.
