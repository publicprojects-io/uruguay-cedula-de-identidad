import { describe, expect, test } from "vitest";

import { compact, ERROR_MESSAGES, IdentifierError, isValid, validate, UruguayCedulaDeIdentidad, type ValidationResult } from "../src/index.js";

/** Every worked example in spec/index.md, with its documented result. */
const WORKED: ReadonlyArray<readonly [string, ValidationResult]> = [
    ["1.234.567-2", { valid: true }],
    ["1.234.567-3", { valid: false, error: "Checksum" }],
    ["1.234.56", { valid: false, error: "Length" }],
    ["1.234.56x-2", { valid: false, error: "Characters" }],
    ["123.456-1", { valid: true }],
    ["123.456-2", { valid: false, error: "Checksum" }],
    ["§.234.567-2", { valid: false, error: "Characters" }],
];

describe("@publicprojects/uruguay-cedula-de-identidad-with-typescript", () => {
    test("the documented example is valid, and every constructor agrees with validate", () => {
        expect(validate("1.234.567-2")).toEqual({ valid: true });
        expect(isValid("1.234.567-2")).toBe(true);
        const id = UruguayCedulaDeIdentidad.parse("1.234.567-2");
        expect(id.value).toBe(compact("1.234.567-2"));
        expect(id.value).toBe("12345672");
        expect(String(id)).toBe(id.value);
        expect(JSON.parse(JSON.stringify(id))).toBe(id.value);
        expect(UruguayCedulaDeIdentidad.tryParse("1.234.567-2")?.equals(id)).toBe(true);
        expect(id.equals(id)).toBe(true);
        expect(id.equals(UruguayCedulaDeIdentidad.parse(compact("1.234.567-2")))).toBe(true);
        expect(id.equals(null)).toBe(false);
        expect(id.equals(undefined)).toBe(false);
        expect(id.equals(id.value)).toBe(false);
        expect(id.equals({})).toBe(false);
    });

    test.each(WORKED)("worked example %j", (value, expected) => {
        expect(validate(value)).toEqual(expected);
        expect(isValid(value)).toBe(expected.valid);
        if (expected.valid) {
            expect(UruguayCedulaDeIdentidad.parse(value).value).toBe(compact(value));
        } else {
            expect(() => UruguayCedulaDeIdentidad.parse(value)).toThrow(IdentifierError);
            try {
                UruguayCedulaDeIdentidad.parse(value);
            } catch (error) {
                expect((error as IdentifierError).kind).toBe(expected.error);
            }
            expect(UruguayCedulaDeIdentidad.tryParse(value)).toBeUndefined();
        }
    });

    test("compact is idempotent, and validating a value or its compact form agrees", () => {
        for (const [value] of WORKED) {
            const once = compact(value);
            expect(compact(once)).toBe(once);
            expect(validate(once)).toEqual(validate(value));
        }
    });

    test("validation is total: no string throws", () => {
        const example = [..."1.234.567-2"];
        for (let i = 0; i < example.length; i++) {
            for (const replacement of ["é", "€", "𝟘", "\u0000", "a", "Z", "-", " "]) {
                const chars = [...example];
                chars[i] = replacement;
                expect(() => validate(chars.join(""))).not.toThrow();
                expect(() => compact(chars.join(""))).not.toThrow();
            }
        }
        for (let i = 0; i + 1 < example.length; i++) {
            for (const replacement of ["é", "ß", "Ñ"]) {
                const chars = [...example];
                chars.splice(i, 2, replacement);
                expect(() => validate(chars.join(""))).not.toThrow();
            }
        }
        for (let n = 0; n < 40; n++) {
            for (const c of ["0", "9", "A", "é", "€", "§"]) {
                expect(() => validate(c.repeat(n))).not.toThrow();
            }
        }
        expect(() => validate("\ud800" + "1.234.567-2")).not.toThrow();
    });

    test("errors name the rule and never echo the input", () => {
        const result = validate("§.234.567-2");
        expect(result).toEqual({ valid: false, error: "Characters" });
        expect(() => UruguayCedulaDeIdentidad.parse("§.234.567-2")).toThrow(IdentifierError);
        try {
            UruguayCedulaDeIdentidad.parse("§.234.567-2");
        } catch (error) {
            expect(error).toBeInstanceOf(IdentifierError);
            expect((error as IdentifierError).kind).toBe("Characters");
            expect((error as IdentifierError).message).toBe(ERROR_MESSAGES.Characters);
            expect((error as IdentifierError).message).not.toContain("§");
        }
        expect(UruguayCedulaDeIdentidad.tryParse("§.234.567-2")).toBeUndefined();
        expect(ERROR_MESSAGES.Checksum).toBe("the check digit or check letter does not match");
        expect(Object.isFrozen(ERROR_MESSAGES)).toBe(true);
    });

    test("a value that is not a string is a programming error", () => {
        expect(() => validate(42 as unknown as string)).toThrow(/^validate:/);
        expect(() => isValid(42 as unknown as string)).toThrow(/^isValid:/);
        expect(() => compact(null as unknown as string)).toThrow(/^compact:/);
        expect(() => UruguayCedulaDeIdentidad.parse(undefined as unknown as string)).toThrow(/^UruguayCedulaDeIdentidad\.parse:/);
        expect(() => UruguayCedulaDeIdentidad.tryParse(undefined as unknown as string)).toThrow(/^UruguayCedulaDeIdentidad\.tryParse:/);
    });
});

describe("@publicprojects/uruguay-cedula-de-identidad-with-typescript: scheme-specific cases", () => {
    test("checks six and seven digit bodies", () => {
        expect(validate("1.234.567-2")).toEqual({ valid: true });
        expect(validate("123.456-1")).toEqual({ valid: true });
        expect(validate("123.456-2")).toEqual({ valid: false, error: "Checksum" });
    });
});
