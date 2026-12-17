// ==== uruguay-cedula-de-identidad
static E validate_compact(const char *s, size_t n) {
    // Older cédulas have six body digits and newer ones seven; with the check digit that is
    // seven or eight digits in all.
    E r = check_digits(s, n, (const size_t[]){7, 8}, 2);
    if (r != E_OK) {
        return r;
    }
    // The body is everything but the last (check) digit.
    // A six-digit body is left-padded with a zero so that it lines up with the seven weights.
    uint32_t body[7] = {0};
    size_t pad = 7 - (n - 1);
    digits_of(s, n - 1, body + pad);
    // The check digit is 10 minus the weighted sum (weights 2 9 8 7 6 3 4) modulo 10; the outer
    // % 10 turns a result of 10 into 0.
    uint32_t check = (10 - weighted_sum(body, 7, (const uint32_t[]){2, 9, 8, 7, 6, 3, 4}, 7) % 10) % 10;
    // Compare with the last digit as given; a mismatch is Checksum.
    return (uint64_t)check == number(s + n - 1, 1) ? E_OK : E_CHECKSUM;
}
// TESTS
static void test_checks_six_and_seven_digit_bodies(void) {
    expect("1.234.567-2", E_OK);
    expect("123.456-1", E_OK);
    expect("123.456-2", E_CHECKSUM);
}
