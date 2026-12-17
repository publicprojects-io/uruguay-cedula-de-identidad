// ==== uruguay-cedula-de-identidad
private static E? ValidateCompact(string s)
{
    // Older cédulas have six body digits and newer ones seven; with the check digit that is
    // seven or eight digits in all.
    if (CheckDigits(s, 7, 8) is { } shape)
    {
        return shape;
    }
    // The body is everything but the last (check) digit.
    // A six-digit body is left-padded with a zero so that it lines up with the seven weights.
    var body = DigitsOf(s[..^1].PadLeft(7, '0'));
    // The check digit is 10 minus the weighted sum (weights 2 9 8 7 6 3 4) modulo 10; the outer
    // % 10 turns a result of 10 into 0.
    var check = (10 - (WeightedSum(body, [2, 9, 8, 7, 6, 3, 4]) % 10)) % 10;
    // Compare with the last digit as given; a mismatch is Checksum.
    return check == Number(s[^1..]) ? null : E.Checksum;
}
// TESTS
/// <summary>Checks six and seven digit bodies.</summary>
[Fact]
public void ChecksSixAndSevenDigitBodies()
{
    Assert.Null(Id.Validate("1.234.567-2"));
    Assert.Null(Id.Validate("123.456-1"));
    Assert.Equal(E.Checksum, Id.Validate("123.456-2"));
}
