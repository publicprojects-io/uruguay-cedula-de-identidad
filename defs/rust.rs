// ==== uruguay-cedula-de-identidad
// EXAMPLE: "1.234.567-2"
/// Six or seven digits and a check digit: the digits, left-padded to seven, times
/// 2 9 8 7 6 3 4, and 10 minus the sum modulo 10.
fn validate_compact(s: &str) -> Result<(), E> {
    // Older cédulas have six body digits and newer ones seven; with the check digit that is
    // seven or eight digits in all.
    check_digits(s, &[7, 8])?;
    // The body is everything but the last (check) digit.
    let mut body = digits_of(&s[..s.len() - 1]);
    // A six-digit body is left-padded with a zero so that it lines up with the seven weights.
    while body.len() < 7 {
        body.insert(0, 0);
    }
    // The check digit is 10 minus the weighted sum (weights 2 9 8 7 6 3 4) modulo 10; the outer
    // % 10 turns a result of 10 into 0.
    let check = (10 - weighted_sum(&body, &[2, 9, 8, 7, 6, 3, 4]) % 10) % 10;
    // Compare with the last digit as given; a mismatch is Checksum.
    if u64::from(check) == number(&s[s.len() - 1..]) { Ok(()) } else { Err(E::Checksum) }
}
// TESTS
#[test]
fn checks_six_and_seven_digit_bodies() {
    assert_eq!(validate("1.234.567-2"), Ok(()));
    assert_eq!(validate("123.456-1"), Ok(()));
    assert_eq!(validate("123.456-2"), Err(E::Checksum));
}
