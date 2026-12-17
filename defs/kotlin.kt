// ==== uruguay-cedula-de-identidad
private fun validateCompact(s: String): ErrorKind? {
    // Older cédulas have six body digits and newer ones seven; with the check digit that is
    // seven or eight digits in all.
    checkDigits(s, 7, 8)?.let { return it }
    // The body is everything but the last (check) digit.
    val given = digitsOf(s.substring(0, s.length - 1))
    // A six-digit body is left-padded with a zero so that it lines up with the seven weights.
    val body = IntArray(7)
    given.copyInto(body, 7 - given.size)
    // The check digit is 10 minus the weighted sum (weights 2 9 8 7 6 3 4) modulo 10; the outer
    // % 10 turns a result of 10 into 0.
    val check = (10 - weightedSum(body, intArrayOf(2, 9, 8, 7, 6, 3, 4)) % 10) % 10
    // Compare with the last digit as given; a mismatch is Checksum.
    return if (check.toLong() == number(s.substring(s.length - 1))) null else ErrorKind.CHECKSUM
}
// TESTS
@Test
fun checksSixAndSevenDigitBodies() {
    expect("1.234.567-2", null)
    expect("123.456-1", null)
    expect("123.456-2", ErrorKind.CHECKSUM)
}
