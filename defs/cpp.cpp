// ==== uruguay-cedula-de-identidad
inline std::optional<error_kind> validate_compact(std::string_view s) {
    // Older cédulas have six body digits and newer ones seven; with the check digit that is
    // seven or eight digits in all.
    if (auto e = check_digits(s, {7, 8})) {
        return e;
    }
    // The body is everything but the last (check) digit.
    std::vector<long long> body = digits_of(s.substr(0, s.size() - 1));
    // A six-digit body is left-padded with a zero so that it lines up with the seven weights.
    while (body.size() < 7) {
        body.insert(body.begin(), 0);
    }
    // The check digit is 10 minus the weighted sum (weights 2 9 8 7 6 3 4) modulo 10; the outer
    // % 10 turns a result of 10 into 0.
    const long long check = (10 - weighted_sum(body, {2, 9, 8, 7, 6, 3, 4}) % 10) % 10;
    // Compare with the last digit as given; a mismatch is Checksum.
    if (check == number(s.substr(s.size() - 1))) {
        return std::nullopt;
    }
    return error_kind::checksum;
}
// TESTS
void test_checks_six_and_seven_digit_bodies() {
    expect("1.234.567-2", std::nullopt);
    expect("123.456-1", std::nullopt);
    expect("123.456-2", error_kind::checksum);
}
