# ==== uruguay-cedula-de-identidad
def _validate_compact(s: str) -> ErrorKind | None:
    # Older cédulas have six body digits and newer ones seven; with the check digit that is
    # seven or eight digits in all.
    shape = _check_digits(s, 7, 8)
    if shape is not None:
        return shape
    # The body is everything but the last (check) digit.
    body = _digits_of(s[:-1])
    # A six-digit body is left-padded with a zero so that it lines up with the seven weights.
    while len(body) < 7:
        body.insert(0, 0)
    # The check digit is 10 minus the weighted sum (weights 2 9 8 7 6 3 4) modulo 10; the outer
    # % 10 turns a result of 10 into 0.
    check = (10 - _weighted_sum(body, [2, 9, 8, 7, 6, 3, 4]) % 10) % 10
    # Compare with the last digit as given; a mismatch is Checksum.
    return None if check == _number(s[-1:]) else ErrorKind.CHECKSUM
# TESTS
def test_checks_six_and_seven_digit_bodies() -> None:
    expect("1.234.567-2", None)
    expect("123.456-1", None)
    expect("123.456-2", ErrorKind.CHECKSUM)
