// ==== uruguay-cedula-de-identidad
private func validateCompact(_ s: [UInt8]) -> ErrorKind? {
    // Older cédulas have six body digits and newer ones seven; with the check digit that is
    // seven or eight digits in all.
    if let e = checkDigits(s, 7, 8) {
        return e
    }
    // The body is everything but the last (check) digit.
    var body = digitsOf(s[..<(s.count - 1)])
    // A six-digit body is left-padded with a zero so that it lines up with the seven weights.
    while body.count < 7 {
        body.insert(0, at: 0)
    }
    // The check digit is 10 minus the weighted sum (weights 2 9 8 7 6 3 4) modulo 10; the outer
    // % 10 turns a result of 10 into 0.
    let check = (10 - weightedSum(body, [2, 9, 8, 7, 6, 3, 4]) % 10) % 10
    // Compare with the last digit as given; a mismatch is Checksum.
    return check == Int(number(s[(s.count - 1)...])) ? nil : .checksum
}
// TESTS
func testChecksSixAndSevenDigitBodies() {
    expect("1.234.567-2", nil)
    expect("123.456-1", nil)
    expect("123.456-2", .checksum)
}
