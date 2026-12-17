# ==== uruguay-cedula-de-identidad
def validate_compact(s)
  # Older cédulas have six body digits and newer ones seven; with the check digit that is
  # seven or eight digits in all.
  shape = check_digits(s, 7, 8)
  return shape if shape

  # The body is everything but the last (check) digit.
  body = digits_of(s[0...-1])
  # A six-digit body is left-padded with a zero so that it lines up with the seven weights.
  body.unshift(0) while body.length < 7
  # The check digit is 10 minus the weighted sum (weights 2 9 8 7 6 3 4) modulo 10; the outer
  # % 10 turns a result of 10 into 0.
  check = (10 - (weighted_sum(body, [2, 9, 8, 7, 6, 3, 4]) % 10)) % 10
  # Compare with the last digit as given; a mismatch is Checksum.
  check == number(s[-1..]) ? nil : :checksum
end
# TESTS
def test_checks_six_and_seven_digit_bodies
  assert_kind "1.234.567-2", nil
  assert_kind "123.456-1", nil
  assert_kind "123.456-2", :checksum
end
