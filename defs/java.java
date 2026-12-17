// ==== uruguay-cedula-de-identidad
private static ErrorKind validateCompact(String s) {
    // Older cédulas have six body digits and newer ones seven; with the check digit that is
    // seven or eight digits in all.
    ErrorKind shape = checkDigits(s, 7, 8);
    if (shape != null) {
        return shape;
    }
    // The body is everything but the last (check) digit.
    int[] given = digitsOf(s.substring(0, s.length() - 1));
    // A six-digit body is left-padded with a zero so that it lines up with the seven weights.
    int[] body = new int[7];
    System.arraycopy(given, 0, body, 7 - given.length, given.length);
    // The check digit is 10 minus the weighted sum (weights 2 9 8 7 6 3 4) modulo 10; the outer
    // % 10 turns a result of 10 into 0.
    int check = (10 - weightedSum(body, new int[] {2, 9, 8, 7, 6, 3, 4}) % 10) % 10;
    // Compare with the last digit as given; a mismatch is Checksum.
    return check == number(s.substring(s.length() - 1)) ? null : ErrorKind.CHECKSUM;
}
// TESTS
@Test
void checksSixAndSevenDigitBodies() {
    expect("1.234.567-2", null);
    expect("123.456-1", null);
    expect("123.456-2", ErrorKind.CHECKSUM);
}
