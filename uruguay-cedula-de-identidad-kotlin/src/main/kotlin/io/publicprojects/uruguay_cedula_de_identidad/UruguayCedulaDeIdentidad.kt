package io.publicprojects.uruguay_cedula_de_identidad

/**
 * A Identity Card Number (Uruguay) that has passed validate, held in its compact form; its
 * companion object holds the functions that validate one.
 *
 * Six or seven digits plus a trailing check digit, written 1.234.567-2. The body is left-padded
 * with zeros to seven digits, multiplied by the weights 2,9,8,7,6,3,4 and summed, and the check
 * digit is the amount that brings the sum to the next multiple of 10 (0 when it already is one).
 *
 * Six or seven digits and a check digit: the digits, left-padded to seven, times 2 9 8 7 6 3 4, and
 * 10 minus the sum modulo 10.
 *
 * Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A value
 * that passes is well formed; it does not prove that the identifier was issued.
 *
 * The constructor is private: the only ways to make a value are [parse] and [parseOrNull], and
 * both validate first, so holding one proves the value is well formed. Equality uses the compact
 * form, so two spellings of the same identifier are equal. This is a plain class rather than a
 * value class so that Java callers see ordinary method names.
 *
 * This package is the Kotlin twin of the Rust crate `uruguay-cedula-de-identidad`: same rules, same
 * error kinds, same worked examples. The contract is in `spec/index.md`.
 *
 * ```kotlin
 * UruguayCedulaDeIdentidad.validate("1.234.567-2") // null
 * UruguayCedulaDeIdentidad.parse("1.234.567-2").value // "12345672"
 * ```
 *
 * @property value The identifier in its [compact] form.
 */
class UruguayCedulaDeIdentidad private constructor(val value: String) : Comparable<UruguayCedulaDeIdentidad> {
    /** True when both hold the same compact form. */
    override fun equals(other: Any?): Boolean = other is UruguayCedulaDeIdentidad && value == other.value

    override fun hashCode(): Int = value.hashCode()

    /** Orders by the compact form. */
    override fun compareTo(other: UruguayCedulaDeIdentidad): Int = value.compareTo(other.value)

    /** The [compact] form, without separators. */
    override fun toString(): String = value

    companion object {
        /**
         * Validates a Identity Card Number (Uruguay). The value is first
         * reduced to its [compact] form; the rules then run in order and the first one broken is
         * returned. The errors this identifier can report, in that order:
         *
         * - [ErrorKind.CHARACTERS]: a character outside the identifier's alphabet, such as a letter
         *   where only digits belong, a lower-case letter, or a symbol.
         * - [ErrorKind.LENGTH]: too few or too many characters once separators are removed.
         * - [ErrorKind.CHECKSUM]: the check digit or check letter does not match the rest of the
         *   number, which usually means a typing mistake.
         *
         * @param value the identifier as typed or stored, with or without separators
         * @return null when every rule passes, otherwise the first rule broken. A passing value is
         *     well formed; it is not proof that the identifier was issued.
         */
        @JvmStatic
        fun validate(value: String): ErrorKind? =
            // Separators are removed first, then the identifier's own rules run on what remains.
            validateCompact(compactUnchecked(value))

        /**
         * True when [validate] accepts the identifier.
         *
         * @param value the identifier as typed or stored
         */
        @JvmStatic
        fun isValid(value: String): Boolean = validate(value) == null

        /**
         * The identifier with its separators (space, dot, dash, slash) removed; nothing else is
         * touched.
         *
         * [validate] calls this first, and [UruguayCedulaDeIdentidad] stores its result. It never
         * fails on a string: validation, not normalization, decides whether a value is acceptable.
         * Applying it twice gives the same result as applying it once.
         *
         * @param value the identifier as typed or stored
         * @return the compact form
         */
        @JvmStatic
        fun compact(value: String): String = compactUnchecked(value)

        /**
         * Validates the identifier and keeps its [compact] form.
         *
         * @param value the identifier as typed or stored
         * @return the validated identifier
         * @throws IdentifierException naming the first rule broken
         */
        @JvmStatic
        fun parse(value: String): UruguayCedulaDeIdentidad {
            validate(value)?.let { throw IdentifierException(it) }
            return UruguayCedulaDeIdentidad(compactUnchecked(value))
        }

        /**
         * Like [parse], but returns null instead of throwing for an invalid value.
         *
         * @param value the identifier as typed or stored
         * @return the validated identifier, or null
         */
        @JvmStatic
        fun parseOrNull(value: String): UruguayCedulaDeIdentidad? = if (isValid(value)) UruguayCedulaDeIdentidad(compactUnchecked(value)) else null

        // -------------------------------------------------------------------------------------
        // The validator. It receives the compact form and applies the scheme's rules in order,
        // returning the first rule broken, or null when every rule passes. It returns exactly
        // what the Rust crate's validator returns for the same input.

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

        /** Separators removed; see [compact]. */
        private fun compactUnchecked(value: String): String = stripSeparators(value)
    }
}

// ---------------------------------------------------------------------------------------------
// Private helpers. Each identifier package carries its own copy of the helpers it uses, so the
// packages share no code and have no dependencies beyond the Kotlin standard library.

/** The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched. */
private fun stripSeparators(value: String): String =
    value.filter { it != ' ' && it != '.' && it != '-' && it != '/' }

/** True when [s] is non-empty and every character is an ASCII digit. */
private fun isDigits(s: String): Boolean = s.isNotEmpty() && s.all { it in '0'..'9' }

/**
 * Every character a digit (else [ErrorKind.CHARACTERS]), and one of the allowed [lengths] (else
 * [ErrorKind.LENGTH]); null when both hold.
 */
private fun checkDigits(s: String, vararg lengths: Int): ErrorKind? = when {
    !isDigits(s) -> ErrorKind.CHARACTERS
    s.length in lengths -> null
    else -> ErrorKind.LENGTH
}

/** The value of each character of an all-digit string. */
private fun digitsOf(s: String): IntArray = IntArray(s.length) { s[it] - '0' }

/** The decimal value of an all-digit string; a value too large for a Long saturates. */
private fun number(s: String): Long {
    var n = 0L
    for (c in s) {
        val d = (c.code - '0'.code) and 0xFFFF
        n = if (n > (Long.MAX_VALUE - d) / 10) Long.MAX_VALUE else n * 10 + d
    }
    return n
}

/** The sum of each digit times its weight, over as many digits as both lists have. */
private fun weightedSum(digits: IntArray, weights: IntArray): Int {
    var sum = 0
    for (i in 0 until minOf(digits.size, weights.size)) {
        sum += digits[i] * weights[i]
    }
    return sum
}
