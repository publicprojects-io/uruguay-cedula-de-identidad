// ==== uruguay-cedula-de-identidad
function validateCompact(s: string): ErrorKind | null {
    // Older cédulas have six body digits and newer ones seven; with the check digit that is
    // seven or eight digits in all.
    const e = checkDigits(s, [7, 8]);
    if (e) return e;
    // The body is everything but the last (check) digit.
    const body = digitsOf(s.slice(0, -1));
    // A six-digit body is left-padded with a zero so that it lines up with the seven weights.
    while (body.length < 7) body.unshift(0);
    // The check digit is 10 minus the weighted sum (weights 2 9 8 7 6 3 4) modulo 10; the outer
    // % 10 turns a result of 10 into 0.
    const check = (10 - (weightedSum(body, [2, 9, 8, 7, 6, 3, 4]) % 10)) % 10;
    // Compare with the last digit as given; a mismatch is Checksum.
    return check === number(s.slice(-1)) ? null : "Checksum";
}
// TESTS
test("checks six and seven digit bodies", () => {
    expect(validate("1.234.567-2")).toEqual({ valid: true });
    expect(validate("123.456-1")).toEqual({ valid: true });
    expect(validate("123.456-2")).toEqual({ valid: false, error: "Checksum" });
});
