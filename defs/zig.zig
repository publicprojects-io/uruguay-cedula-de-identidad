// ==== uruguay-cedula-de-identidad
/// The longest compact form a valid value can have.
const max_compact_length: usize = 8;

fn validateCompact(s: []const u8) ?ErrorKind {
    // Older cédulas have six body digits and newer ones seven; with the check digit that is
    // seven or eight digits in all.
    if (checkDigits(s, &.{ 7, 8 })) |e| return e;
    // The body is everything but the last (check) digit.
    const digits = s[0 .. s.len - 1];
    // A six-digit body is left-padded with a zero so that it lines up with the seven weights.
    var body: [7]i64 = @splat(0);
    const pad = 7 - digits.len;
    for (digits, 0..) |c, i| {
        body[pad + i] = digitValue(c);
    }
    // The check digit is 10 minus the weighted sum (weights 2 9 8 7 6 3 4) modulo 10; the outer
    // % 10 turns a result of 10 into 0.
    const check = @mod(10 - @mod(weightedSum(&body, &.{ 2, 9, 8, 7, 6, 3, 4 }), 10), 10);
    // Compare with the last digit as given; a mismatch is Checksum.
    if (check == number(s[s.len - 1 ..])) return null;
    return .checksum;
}
// TESTS
test "checks_six_and_seven_digit_bodies" {
    try expect("1.234.567-2", null);
    try expect("123.456-1", null);
    try expect("123.456-2", .checksum);
}
