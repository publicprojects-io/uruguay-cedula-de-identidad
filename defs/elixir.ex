# ==== uruguay-cedula-de-identidad
defp validate_compact(s) do
  # Older cédulas have six body digits and newer ones seven; with the check digit that is
  # seven or eight digits in all.
  with :ok <- check_digits(s, [7, 8]) do
    n = byte_size(s)
    # The body is everything but the last (check) digit.
    body = digits_of(binary_part(s, 0, n - 1))
    # A six-digit body is left-padded with a zero so that it lines up with the seven weights.
    body = List.duplicate(0, max(0, 7 - length(body))) ++ body
    # The check digit is 10 minus the weighted sum (weights 2 9 8 7 6 3 4) modulo 10; the outer
    # % 10 turns a result of 10 into 0.
    check = rem(10 - rem(weighted_sum(body, [2, 9, 8, 7, 6, 3, 4]), 10), 10)
    # Compare with the last digit as given; a mismatch is Checksum.
    if check == number(binary_part(s, n - 1, 1)), do: :ok, else: {:error, :checksum}
  end
end
# TESTS
test "checks six and seven digit bodies" do
  expect("1.234.567-2", :ok)
  expect("123.456-1", :ok)
  expect("123.456-2", :checksum)
end
