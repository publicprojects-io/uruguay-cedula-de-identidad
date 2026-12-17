package io.publicprojects.uruguay_cedula_de_identidad;

import java.util.Objects;
import java.util.Optional;

/**
 * A Identity Card Number (Uruguay) that has passed validate, held in its compact form, together
 * with the static methods that validate one.
 *
 * <p>Six or seven digits and a check digit: the digits, left-padded to seven, times 2 9 8 7 6 3 4, and
 * 10 minus the sum modulo 10.
 *
 * <p>The constructor is private: the only ways to make a value are {@link #parse(String)} and
 * {@link #tryParse(String)}, and both validate first, so holding one proves the value is well
 * formed. Equality uses the compact form, so two spellings of the same identifier are equal.
 *
 * <pre>{@code
 * UruguayCedulaDeIdentidad.validate("1.234.567-2"); // Optional.empty
 * UruguayCedulaDeIdentidad.parse("1.234.567-2").value(); // "12345672"
 * }</pre>
 */
public final class UruguayCedulaDeIdentidad implements Comparable<UruguayCedulaDeIdentidad> {
    private final String value;

    private UruguayCedulaDeIdentidad(String value) {
        this.value = value;
    }

    /**
     * Validates a Identity Card Number (Uruguay). The value is first reduced to
     * its {@link #compact(String)} form; the rules then run in order and the first one broken is
     * returned. The errors this identifier can report, in that order:
     *
     * <ul>
     *   <li>{@link ErrorKind#CHARACTERS}: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.</li>
     *   <li>{@link ErrorKind#LENGTH}: too few or too many characters once separators are removed.</li>
     *   <li>{@link ErrorKind#CHECKSUM}: the check digit or check letter does not match the rest of the number, which usually means a typing mistake.</li>
     * </ul>
     *
     * @param value the identifier as typed or stored, with or without separators
     * @return empty when every rule passes, otherwise the first rule broken. A passing value is
     *     well formed; it is not proof that the identifier was issued.
     * @throws NullPointerException if {@code value} is null
     */
    public static Optional<ErrorKind> validate(String value) {
        Objects.requireNonNull(value, "value");
        // Separators are removed first, then the identifier's own rules run on what remains.
        return Optional.ofNullable(validateCompact(compactUnchecked(value)));
    }

    /**
     * True when {@link #validate(String)} accepts the identifier.
     *
     * @param value the identifier as typed or stored
     * @return whether the identifier is well formed
     * @throws NullPointerException if {@code value} is null
     */
    public static boolean isValid(String value) {
        return validate(value).isEmpty();
    }

    /**
     * The identifier with its separators (space, dot, dash, slash) removed; nothing else is
     * touched.
     *
     * <p>{@link #validate(String)} calls this first, and {@link UruguayCedulaDeIdentidad} stores its result. It
     * never fails on a string: validation, not normalization, decides whether a value is
     * acceptable. Applying it twice gives the same result as applying it once.
     *
     * @param value the identifier as typed or stored
     * @return the compact form
     * @throws NullPointerException if {@code value} is null
     */
    public static String compact(String value) {
        Objects.requireNonNull(value, "value");
        return compactUnchecked(value);
    }

    /**
     * Validates the identifier and keeps its {@link #compact(String)} form.
     *
     * @param value the identifier as typed or stored
     * @return the validated identifier
     * @throws IdentifierException naming the first rule broken
     * @throws NullPointerException if {@code value} is null
     */
    public static UruguayCedulaDeIdentidad parse(String value) {
        Objects.requireNonNull(value, "value");
        String normalized = compactUnchecked(value);
        ErrorKind error = validateCompact(normalized);
        if (error != null) {
            throw new IdentifierException(error);
        }
        return new UruguayCedulaDeIdentidad(normalized);
    }

    /**
     * Like {@link #parse(String)}, but returns an empty {@code Optional} instead of throwing
     * for an invalid value.
     *
     * @param value the identifier as typed or stored
     * @return the validated identifier, or empty
     * @throws NullPointerException if {@code value} is null
     */
    public static Optional<UruguayCedulaDeIdentidad> tryParse(String value) {
        Objects.requireNonNull(value, "value");
        String normalized = compactUnchecked(value);
        return validateCompact(normalized) == null ? Optional.of(new UruguayCedulaDeIdentidad(normalized)) : Optional.empty();
    }

    /**
     * The identifier in its {@link #compact(String)} form.
     *
     * @return the compact form
     */
    public String value() {
        return value;
    }

    /** True when both hold the same compact form. */
    @Override
    public boolean equals(Object other) {
        return other instanceof UruguayCedulaDeIdentidad that && value.equals(that.value);
    }

    @Override
    public int hashCode() {
        return value.hashCode();
    }

    /** Orders by the compact form. */
    @Override
    public int compareTo(UruguayCedulaDeIdentidad other) {
        return value.compareTo(other.value);
    }

    /** The {@link #compact(String)} form, without separators. */
    @Override
    public String toString() {
        return value;
    }

    // -----------------------------------------------------------------------------------------
    // The validator. It receives the compact form and applies the scheme's rules in order,
    // returning the first rule broken, or null when every rule passes. It returns exactly what
    // the Rust crate's validator returns for the same input.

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

    /** Separators removed; see {@link #compact(String)}. */
    private static String compactUnchecked(String value) {
        return stripSeparators(value);
    }

    // -----------------------------------------------------------------------------------------
    // Private helpers. Each identifier package carries its own copy of the helpers it uses, so
    // the packages share no code and have no dependencies.

    /** The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched. */
    private static String stripSeparators(String value) {
        StringBuilder out = new StringBuilder(value.length());
        for (int i = 0; i < value.length(); i++) {
            char c = value.charAt(i);
            if (c != ' ' && c != '.' && c != '-' && c != '/') {
                out.append(c);
            }
        }
        return out.toString();
    }

    /** True when {@code s} is non-empty and every character is an ASCII digit. */
    private static boolean isDigits(String s) {
        if (s.isEmpty()) {
            return false;
        }
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c < '0' || c > '9') {
                return false;
            }
        }
        return true;
    }

    /**
     * Every character a digit (else {@code CHARACTERS}), and one of the allowed lengths (else
     * {@code LENGTH}); {@code null} when both hold.
     */
    private static ErrorKind checkDigits(String s, int... lengths) {
        if (!isDigits(s)) {
            return ErrorKind.CHARACTERS;
        }
        for (int length : lengths) {
            if (s.length() == length) {
                return null;
            }
        }
        return ErrorKind.LENGTH;
    }

    /** The value of each character of an all-digit string. */
    private static int[] digitsOf(String s) {
        int[] digits = new int[s.length()];
        for (int i = 0; i < s.length(); i++) {
            digits[i] = s.charAt(i) - '0';
        }
        return digits;
    }

    /** The decimal value of an all-digit string; a value too large for a long saturates. */
    private static long number(String s) {
        long n = 0;
        for (int i = 0; i < s.length(); i++) {
            int d = (s.charAt(i) - '0') & 0xFFFF;
            n = n > (Long.MAX_VALUE - d) / 10 ? Long.MAX_VALUE : n * 10 + d;
        }
        return n;
    }

    /** The sum of each digit times its weight, over as many digits as both lists have. */
    private static int weightedSum(int[] digits, int[] weights) {
        int sum = 0;
        int n = Math.min(digits.length, weights.length);
        for (int i = 0; i < n; i++) {
            sum += digits[i] * weights[i];
        }
        return sum;
    }
}
