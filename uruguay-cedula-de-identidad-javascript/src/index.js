/**
 * # Identity Card Number — Uruguay
 *
 * Validate the Identity Card Number of Uruguay (Cédula de Identidad).
 *
 * Six or seven digits plus a trailing check digit, written 1.234.567-2. The body is left-padded
 * with zeros to seven digits, multiplied by the weights 2,9,8,7,6,3,4 and summed, and the check
 * digit is the amount that brings the sum to the next multiple of 10 (0 when it already is one).
 *
 * **Where to find it:** Printed on the Cédula de Identidad issued by the Dirección Nacional de
 * Identificación Civil, and asked for by health providers (ASSE and mutualistas), banks and
 * government services.
 *
 * | | |
 * |---|---|
 * | Country | Uruguay (Uruguay), ISO 3166 code `UY` |
 * | Identifier | Identity Card Number |
 * | Native name | Cédula de Identidad |
 * | Check digit | yes, verified by this package |
 *
 * ## Format
 *
 * Six or seven digits plus a trailing check digit, written 1.234.567-2. The body is left-padded
 * with zeros to seven digits, multiplied by the weights 2,9,8,7,6,3,4 and summed, and the check
 * digit is the amount that brings the sum to the next multiple of 10 (0 when it already is one).
 *
 * ## Validation rules
 *
 * Six or seven digits and a check digit: the digits, left-padded to seven, times 2 9 8 7 6 3 4, and
 * 10 minus the sum modulo 10.
 *
 * The rules are tried in order and the first one broken is reported:
 *
 * - `"Characters"`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
 * - `"Length"`: too few or too many characters once separators are removed.
 * - `"Checksum"`: the check digit or check letter does not match the rest of the number, which usually means a typing mistake.
 *
 * Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A value
 * that passes is well formed; it does not prove that the identifier was issued.
 *
 * ## Example
 *
 * ```js
 * import { validate, UruguayCedulaDeIdentidad } from "@publicprojects/uruguay-cedula-de-identidad-with-javascript";
 *
 * validate("1.234.567-2"); // { valid: true }
 * UruguayCedulaDeIdentidad.parse("1.234.567-2").value; // "12345672"
 * ```
 *
 * This package is the JavaScript twin of the Rust crate `uruguay-cedula-de-identidad`: same rules,
 * same error
 * kinds, same worked examples. The contract is in `spec/index.md`.
 *
 * @module
 */

/**
 * The rule an identifier broke. The kinds are the same in every identifier package of this
 * family, and match the Rust crates' `Error` variants.
 *
 * - `"Characters"`: reported for a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
 * - `"Length"`: reported for too few or too many characters once separators are removed.
 * - `"Checksum"`: reported for the check digit or check letter does not match the rest of the number, which usually means a typing mistake.
 * - `"Date"`: never reported by this identifier.
 * - `"Structure"`: never reported by this identifier.
 *
 * @typedef {"Characters" | "Length" | "Checksum" | "Date" | "Structure"} ErrorKind
 */

/**
 * The result of {@link validate}: valid, or invalid with the first rule broken.
 *
 * @typedef {{ readonly valid: true } | { readonly valid: false; readonly error: ErrorKind }} ValidationResult
 */

/**
 * A short lower-case description of each {@link ErrorKind}, the same text as the Rust crate's
 * `Display`. Suitable for a log line or as the basis of a user-facing message; it never contains
 * any part of the input.
 *
 * @example
 * ```js
 * ERROR_MESSAGES.Checksum; // "the check digit or check letter does not match"
 * ```
 *
 * @type {Readonly<Record<ErrorKind, string>>}
 */
export const ERROR_MESSAGES = Object.freeze({
    Characters: "characters that cannot appear in this identifier",
    Length: "the wrong number of characters",
    Checksum: "the check digit or check letter does not match",
    Date: "an embedded date that is not a real calendar date",
    Structure: "a structural rule of the scheme is broken",
});

/**
 * Thrown by {@link UruguayCedulaDeIdentidad.parse} for a value that {@link validate} rejects. Its `kind` names
 * the rule broken and its `message` is {@link ERROR_MESSAGES}`[kind]`; neither contains any
 * part of the input, so it is safe to log.
 *
 * @example
 * ```js
 * try {
 *     UruguayCedulaDeIdentidad.parse("§.234.567-2");
 * } catch (error) {
 *     if (error instanceof IdentifierError) error.kind; // "Characters"
 * }
 * ```
 */
export class IdentifierError extends Error {
    /**
     * @param {ErrorKind} kind - The rule the value broke.
     */
    constructor(kind) {
        super(ERROR_MESSAGES[kind]);
        this.name = "IdentifierError";
        /**
         * The rule the value broke.
         *
         * @readonly
         * @type {ErrorKind}
         */
        this.kind = kind;
    }
}

/**
 * The one valid result, shared because it carries no data.
 *
 * @type {ValidationResult}
 */
const VALID = Object.freeze({ valid: true });

/**
 * A value that is not a string is a programming error, not invalid data, so it throws.
 *
 * @param {unknown} value - The argument to check.
 * @param {string} name - The function name, for the error message.
 * @returns {string} The value, now known to be a string.
 * @throws {TypeError} when `value` is not a string.
 */
function requireString(value, name) {
    if (typeof value !== "string") {
        throw new TypeError(`${name}: expected a string, got ${typeof value}`);
    }
    return value;
}

/**
 * Validates a Identity Card Number (Uruguay).
 *
 * Six or seven digits and a check digit: the digits, left-padded to seven, times 2 9 8 7 6 3 4, and
 * 10 minus the sum modulo 10.
 *
 * The value is first reduced to its {@link compact} form; the rules then run in order and the
 * first one broken is returned. The errors this identifier can report, in that order:
 *
 * - `"Characters"`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
 * - `"Length"`: too few or too many characters once separators are removed.
 * - `"Checksum"`: the check digit or check letter does not match the rest of the number, which usually means a typing mistake.
 *
 * @example
 * ```js
 * validate("1.234.567-2"); // { valid: true }
 * validate("§.234.567-2"); // { valid: false, error: "Characters" }
 * ```
 *
 * @param {string} value - The identifier as typed or stored, with or without separators.
 * @returns {ValidationResult} `{ valid: true }`, or `{ valid: false, error }` naming the first
 *   rule broken. A valid value is well formed; it is not proof that the identifier was issued.
 * @throws {TypeError} when `value` is not a string.
 */
export function validate(value) {
    // Separators are removed first, then the identifier's own rules run on what remains.
    const error = validateCompact(compactUnchecked(requireString(value, "validate")));
    return error === null ? VALID : Object.freeze({ valid: false, error });
}

/**
 * True when {@link validate} accepts the identifier. Use it where only a yes or no is needed,
 * such as filtering a list; use {@link validate} when the reason matters.
 *
 * @example
 * ```js
 * isValid("1.234.567-2"); // true
 * isValid(""); // false
 * ```
 *
 * @param {string} value - The identifier as typed or stored.
 * @returns {boolean} Whether the identifier is well formed.
 * @throws {TypeError} when `value` is not a string.
 */
export function isValid(value) {
    return validateCompact(compactUnchecked(requireString(value, "isValid"))) === null;
}

/**
 * The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
 *
 * {@link validate} calls this first, and {@link UruguayCedulaDeIdentidad} stores its result. It never fails on
 * a string: validation, not normalization, decides whether a value is acceptable. Applying it
 * twice gives the same result as applying it once.
 *
 * @example
 * ```js
 * compact("1.234.567-2"); // "12345672"
 * ```
 *
 * @param {string} value - The identifier as typed or stored.
 * @returns {string} The compact form.
 * @throws {TypeError} when `value` is not a string.
 */
export function compact(value) {
    return compactUnchecked(requireString(value, "compact"));
}

/** Proves that a call to the {@link UruguayCedulaDeIdentidad} constructor comes from this module. */
const CONSTRUCT = Symbol("UruguayCedulaDeIdentidad");

/**
 * A Identity Card Number (Uruguay) that has passed {@link validate}, held in its
 * {@link compact} form.
 *
 * The constructor is private: the only ways to make one are {@link UruguayCedulaDeIdentidad.parse} and
 * {@link UruguayCedulaDeIdentidad.tryParse}, and both validate first, so holding a `UruguayCedulaDeIdentidad` proves the value
 * is well formed. Two spellings of one identifier give equal values.
 *
 * @example
 * ```js
 * const id = UruguayCedulaDeIdentidad.parse("1.234.567-2");
 * id.value; // "12345672"
 * String(id); // "12345672"
 * JSON.stringify({ id }); // "{\"id\":\"12345672\"}"
 * ```
 */
export class UruguayCedulaDeIdentidad {
    /** @type {string} */
    #value;

    /**
     * Private: use {@link UruguayCedulaDeIdentidad.parse} or {@link UruguayCedulaDeIdentidad.tryParse}.
     *
     * @private
     * @param {symbol} token - The module's private construction token.
     * @param {string} value - The compact form of a valid identifier.
     * @throws {TypeError} when called from outside this module.
     */
    constructor(token, value) {
        if (token !== CONSTRUCT) {
            throw new TypeError("UruguayCedulaDeIdentidad: use UruguayCedulaDeIdentidad.parse or UruguayCedulaDeIdentidad.tryParse");
        }
        this.#value = value;
    }

    /**
     * Validates the identifier and keeps its {@link compact} form.
     *
     * @example
     * ```js
     * UruguayCedulaDeIdentidad.parse("1.234.567-2").value; // "12345672"
     * ```
     *
     * @param {string} value - The identifier as typed or stored.
     * @returns {UruguayCedulaDeIdentidad} The validated identifier.
     * @throws {IdentifierError} naming the first rule broken; see {@link validate}.
     * @throws {TypeError} when `value` is not a string.
     */
    static parse(value) {
        const normalized = compactUnchecked(requireString(value, "UruguayCedulaDeIdentidad.parse"));
        const error = validateCompact(normalized);
        if (error !== null) throw new IdentifierError(error);
        return new UruguayCedulaDeIdentidad(CONSTRUCT, normalized);
    }

    /**
     * Like {@link UruguayCedulaDeIdentidad.parse}, but returns `undefined` instead of throwing for an invalid
     * value.
     *
     * @example
     * ```js
     * UruguayCedulaDeIdentidad.tryParse("§.234.567-2"); // undefined
     * ```
     *
     * @param {string} value - The identifier as typed or stored.
     * @returns {UruguayCedulaDeIdentidad | undefined} The validated identifier, or `undefined` when it is invalid.
     * @throws {TypeError} when `value` is not a string.
     */
    static tryParse(value) {
        const normalized = compactUnchecked(requireString(value, "UruguayCedulaDeIdentidad.tryParse"));
        return validateCompact(normalized) === null ? new UruguayCedulaDeIdentidad(CONSTRUCT, normalized) : undefined;
    }

    /**
     * The identifier in its {@link compact} form.
     *
     * @returns {string}
     */
    get value() {
        return this.#value;
    }

    /**
     * True when both hold the same identifier (compared in {@link compact} form).
     *
     * @param {unknown} other - The identifier to compare with.
     * @returns {boolean}
     */
    equals(other) {
        return other instanceof UruguayCedulaDeIdentidad && this.#value === other.#value;
    }

    /**
     * The {@link compact} form, without separators.
     *
     * @returns {string}
     */
    toString() {
        return this.#value;
    }

    /**
     * The {@link compact} form, so `JSON.stringify` writes the identifier as a string.
     *
     * @returns {string}
     */
    toJSON() {
        return this.#value;
    }
}

// ---------------------------------------------------------------------------------------------
// The validator. It receives the compact form and applies the scheme's rules in order,
// returning the first rule broken, or null when every rule passes. It returns exactly what the
// Rust crate's validator returns for the same input.

/**
 * The scheme's rules, applied in order to the compact form: the first rule broken, or `null`
 * when every rule passes. Returns exactly what the Rust crate's `validate_compact` returns.
 *
 * @param {string} s
 * @returns {ErrorKind | null}
 */
function validateCompact(s) {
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

/**
 * Separators removed; see the exported `compact`.
 *
 * @param {string} value
 * @returns {string}
 */
function compactUnchecked(value) {
    return stripSeparators(value);
}

// ---------------------------------------------------------------------------------------------
// Private helpers. Each identifier package carries its own copy of the helpers it uses, so the
// packages share no code and have no dependencies.

/**
 * The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
 *
 * @param {string} value
 * @returns {string}
 */
function stripSeparators(value) {
    return value.replace(/[ .\-/]/g, "");
}

/**
 * True when `s` is non-empty and every character is an ASCII digit.
 *
 * @param {string} s
 * @returns {boolean}
 */
function isDigits(s) {
    return /^[0-9]+$/.test(s);
}

/**
 * Every character a digit (else `"Characters"`), and one of the allowed lengths (else
 * `"Length"`); `null` when both hold.
 *
 * @param {string} s
 * @param {readonly number[]} lengths
 * @returns {ErrorKind | null}
 */
function checkDigits(s, lengths) {
    if (!isDigits(s)) return "Characters";
    if (!lengths.includes(s.length)) return "Length";
    return null;
}

/**
 * The value of each character of an all-digit string.
 *
 * @param {string} s
 * @returns {number[]}
 */
function digitsOf(s) {
    return Array.from(s, (c) => c.charCodeAt(0) - 48);
}

/**
 * The decimal value of an all-digit string (callers keep it under 16 digits, where it is
 * exact). Like the Rust `u64`, a value too large saturates, here at 2^64, so it never becomes
 * `Infinity`.
 *
 * @param {string} s
 * @returns {number}
 */
function number(s) {
    let n = 0;
    for (let i = 0; i < s.length; i++) n = Math.min(n * 10 + (s.charCodeAt(i) - 48), 2 ** 64);
    return n;
}

/**
 * The sum of each digit times its weight, over as many digits as both lists have.
 *
 * @param {readonly number[]} digits
 * @param {readonly number[]} weights
 * @returns {number}
 */
function weightedSum(digits, weights) {
    let sum = 0;
    const n = Math.min(digits.length, weights.length);
    for (let i = 0; i < n; i++) sum += (digits[i] ?? 0) * (weights[i] ?? 0);
    return sum;
}
