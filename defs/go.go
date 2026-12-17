// ==== uruguay-cedula-de-identidad
func validateCompact(s string) ErrorKind {
	// Older cédulas have six body digits and newer ones seven; with the check digit that is
	// seven or eight digits in all.
	if e := checkDigits(s, 7, 8); e != none {
		return e
	}
	// The body is everything but the last (check) digit.
	body := digitsOf(s[:len(s)-1])
	// A six-digit body is left-padded with a zero so that it lines up with the seven weights.
	for len(body) < 7 {
		body = append([]int{0}, body...)
	}
	// The check digit is 10 minus the weighted sum (weights 2 9 8 7 6 3 4) modulo 10; the outer
	// % 10 turns a result of 10 into 0.
	check := (10 - weightedSum(body, []int{2, 9, 8, 7, 6, 3, 4})%10) % 10
	// Compare with the last digit as given; a mismatch is Checksum.
	if check == int(number(s[len(s)-1:])) {
		return none
	}
	return Checksum
}
// TESTS
func TestChecksSixAndSevenDigitBodies(t *testing.T) {
	expect(t, "1.234.567-2", none)
	expect(t, "123.456-1", none)
	expect(t, "123.456-2", Checksum)
}
