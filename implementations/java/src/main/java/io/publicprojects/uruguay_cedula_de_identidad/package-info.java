/**
 * Validate the Identity Card Number of Uruguay (Cédula de Identidad).
 *
 * <p>Six or seven digits plus a trailing check digit, written 1.234.567-2. The body is left-padded
 * with zeros to seven digits, multiplied by the weights 2,9,8,7,6,3,4 and summed, and the check
 * digit is the amount that brings the sum to the next multiple of 10 (0 when it already is one).
 *
 * <p>Six or seven digits and a check digit: the digits, left-padded to seven, times 2 9 8 7 6 3 4, and
 * 10 minus the sum modulo 10.
 *
 * <p>The rules are tried in order and the first one broken is reported:
 *
 * <ul>
 *   <li>{@link ErrorKind#CHARACTERS}: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.</li>
 *   <li>{@link ErrorKind#LENGTH}: too few or too many characters once separators are removed.</li>
 *   <li>{@link ErrorKind#CHECKSUM}: the check digit or check letter does not match the rest of the number, which usually means a typing mistake.</li>
 * </ul>
 *
 * <p>Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A
 * value that passes is well formed; it does not prove that the identifier was issued.
 *
 * <p>This package is the Java twin of the Rust crate {@code uruguay-cedula-de-identidad}: same rules, same error
 * kinds, same worked examples. The contract is in {@code spec/index.md}.
 */
package io.publicprojects.uruguay_cedula_de_identidad;
