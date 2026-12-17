// ==== uruguay-cedula-de-identidad
private static function validateCompact(string $s): ?ErrorKind
{
    // Older cédulas have six body digits and newer ones seven; with the check digit that is
    // seven or eight digits in all.
    $e = self::checkDigits($s, [7, 8]);
    if ($e !== null) {
        return $e;
    }
    // The body is everything but the last (check) digit.
    $body = self::digitsOf(substr($s, 0, -1));
    // A six-digit body is left-padded with a zero so that it lines up with the seven weights.
    while (count($body) < 7) {
        array_unshift($body, 0);
    }
    // The check digit is 10 minus the weighted sum (weights 2 9 8 7 6 3 4) modulo 10; the outer
    // % 10 turns a result of 10 into 0.
    $check = (10 - self::weightedSum($body, [2, 9, 8, 7, 6, 3, 4]) % 10) % 10;
    // Compare with the last digit as given; a mismatch is Checksum.
    return $check === self::number(substr($s, -1)) ? null : ErrorKind::Checksum;
}
// TESTS
public function testChecksSixAndSevenDigitBodies(): void
{
    $this->expect('1.234.567-2', null);
    $this->expect('123.456-1', null);
    $this->expect('123.456-2', ErrorKind::Checksum);
}
