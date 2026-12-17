import Foundation
import XCTest
import PublicProjectsUruguayCedulaDeIdentidad

final class UruguayCedulaDeIdentidadTests: XCTestCase {
    /// Every worked example in spec/index.md, with its documented result (nil when valid).
    let worked: [(String, ErrorKind?)] = [
        ("1.234.567-2", nil),
        ("1.234.567-3", .checksum),
        ("1.234.56", .length),
        ("1.234.56x-2", .characters),
        ("123.456-1", nil),
        ("123.456-2", .checksum),
        ("§.234.567-2", .characters),
    ]

    /// Asserts the result of `validate` for one value; nil means valid.
    func expect(_ value: String, _ want: ErrorKind?, file: StaticString = #filePath, line: UInt = #line) {
        XCTAssertEqual(UruguayCedulaDeIdentidad.validate(value), want, "validate(\(value.debugDescription))", file: file, line: line)
    }

    /// Asserts that two strings have the same UTF-8 bytes (String == would allow canonical
    /// equivalents).
    func sameBytes(_ a: String, _ b: String, file: StaticString = #filePath, line: UInt = #line) {
        XCTAssertEqual(Array(a.utf8), Array(b.utf8), "\(a.debugDescription) != \(b.debugDescription)", file: file, line: line)
    }

    func testExampleIsValidAndEveryConstructorAgrees() throws {
        expect("1.234.567-2", nil)
        XCTAssertTrue(UruguayCedulaDeIdentidad.isValid("1.234.567-2"))
        let id = try UruguayCedulaDeIdentidad.parse("1.234.567-2")
        sameBytes(id.value, UruguayCedulaDeIdentidad.compact("1.234.567-2"))
        sameBytes(id.value, "12345672")
        sameBytes(id.description, id.value)
        XCTAssertEqual(UruguayCedulaDeIdentidad("1.234.567-2"), id)
        XCTAssertEqual(UruguayCedulaDeIdentidad(id.description), id)
        XCTAssertEqual(try UruguayCedulaDeIdentidad.parse(UruguayCedulaDeIdentidad.compact("1.234.567-2")), id, "two spellings of one identifier differ")
        XCTAssertEqual(Set([id, try UruguayCedulaDeIdentidad.parse(UruguayCedulaDeIdentidad.compact("1.234.567-2"))]).count, 1)
        XCTAssertFalse(id < id)
        let data = try JSONEncoder().encode([id])
        let encoder = JSONEncoder()
        encoder.outputFormatting = .withoutEscapingSlashes
        XCTAssertEqual(String(decoding: try encoder.encode([id]), as: UTF8.self), "[\"12345672\"]")
        XCTAssertEqual(try JSONDecoder().decode([UruguayCedulaDeIdentidad].self, from: data), [id])
        XCTAssertThrowsError(try JSONDecoder().decode([UruguayCedulaDeIdentidad].self, from: Data("[\"§.234.567-2\"]".utf8)))
    }

    func testWorkedExamples() {
        for (value, want) in worked {
            expect(value, want)
            XCTAssertEqual(UruguayCedulaDeIdentidad.isValid(value), want == nil, "isValid(\(value.debugDescription)) disagrees with validate")
            XCTAssertEqual(UruguayCedulaDeIdentidad(value) == nil, want != nil)
            do {
                let id = try UruguayCedulaDeIdentidad.parse(value)
                XCTAssertNil(want, "parse(\(value.debugDescription)) accepted")
                sameBytes(id.value, UruguayCedulaDeIdentidad.compact(value))
            } catch {
                XCTAssertEqual(error as? ErrorKind, want, "parse(\(value.debugDescription)) threw \(error)")
            }
        }
    }

    func testCompactIsIdempotent() {
        for (value, want) in worked {
            let once = UruguayCedulaDeIdentidad.compact(value)
            sameBytes(UruguayCedulaDeIdentidad.compact(once), once)
            expect(once, want)
        }
    }

    func testValidationIsTotal() {
        let scalars = Array("1.234.567-2".unicodeScalars)
        let replacements: [Unicode.Scalar] = ["é", "€", "𝟘", "\u{0}", "a", "Z", "-", " ", "\u{301}"]
        for i in scalars.indices {
            for r in replacements {
                var copied = scalars
                copied[i] = r
                let value = String(String.UnicodeScalarView(copied))
                _ = UruguayCedulaDeIdentidad.validate(value)
                _ = UruguayCedulaDeIdentidad.compact(value)
                _ = UruguayCedulaDeIdentidad(value)
            }
        }
        for i in 0..<max(scalars.count - 1, 0) {
            for r in ["é", "ß", "Ñ", "𝟘", "e\u{301}", "🇬🇧"] {
                let value = String(String.UnicodeScalarView(scalars[..<i])) + r + String(String.UnicodeScalarView(scalars[(i + 2)...]))
                _ = UruguayCedulaDeIdentidad.validate(value)
            }
        }
        for n in 0..<40 {
            for c in ["0", "9", "A", "é", "€", "§"] {
                _ = UruguayCedulaDeIdentidad.validate(String(repeating: c, count: n))
            }
        }
        // Swift strings are always valid Unicode; decoding invalid UTF-8 gives U+FFFD.
        _ = UruguayCedulaDeIdentidad.validate(String(decoding: [0xFF, 0xFE], as: UTF8.self))
    }

    func testErrorsNameTheRuleAndNeverEchoTheInput() {
        let error = UruguayCedulaDeIdentidad.validate("§.234.567-2")
        XCTAssertEqual(error, .characters)
        XCTAssertEqual(error?.description, "characters that cannot appear in this identifier")
        XCTAssertFalse(String(describing: error).contains("§"))
        XCTAssertEqual(ErrorKind.checksum.description, "the check digit or check letter does not match")
        XCTAssertEqual(ErrorKind.allCases.map(\.rawValue), ["Characters", "Length", "Checksum", "Date", "Structure"])
    }

    // Scheme-specific cases, ported from the Rust crate's tests.

    func testChecksSixAndSevenDigitBodies() {
        expect("1.234.567-2", nil)
        expect("123.456-1", nil)
        expect("123.456-2", .checksum)
    }
}
