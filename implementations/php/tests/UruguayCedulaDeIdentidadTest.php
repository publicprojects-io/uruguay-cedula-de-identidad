<?php

declare(strict_types=1);

namespace PublicProjects\UruguayCedulaDeIdentidad\Tests;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use PublicProjects\UruguayCedulaDeIdentidad\ErrorKind;
use PublicProjects\UruguayCedulaDeIdentidad\IdentifierException;
use PublicProjects\UruguayCedulaDeIdentidad\UruguayCedulaDeIdentidad;

final class UruguayCedulaDeIdentidadTest extends TestCase
{
    /**
     * Every worked example in spec/index.md, with its documented result (null when valid).
     *
     * @return list<array{string, ?ErrorKind}>
     */
    public static function worked(): array
    {
        return [
            ['1.234.567-2', null],
            ['1.234.567-3', ErrorKind::Checksum],
            ['1.234.56', ErrorKind::Length],
            ['1.234.56x-2', ErrorKind::Characters],
            ['123.456-1', null],
            ['123.456-2', ErrorKind::Checksum],
            ['§.234.567-2', ErrorKind::Characters],
        ];
    }

    /**
     * Asserts the result of validate for one value; a null expected kind means valid.
     */
    private function expect(string $value, ?ErrorKind $expected): void
    {
        self::assertSame($expected, UruguayCedulaDeIdentidad::validate($value), $value);
    }

    public function testExampleIsValidAndEveryConstructorAgrees(): void
    {
        $this->expect('1.234.567-2', null);
        self::assertTrue(UruguayCedulaDeIdentidad::isValid('1.234.567-2'));
        $id = UruguayCedulaDeIdentidad::parse('1.234.567-2');
        self::assertSame(UruguayCedulaDeIdentidad::compact('1.234.567-2'), $id->value());
        self::assertSame('12345672', $id->value());
        self::assertSame($id->value(), (string) $id);
        $again = UruguayCedulaDeIdentidad::tryParse('1.234.567-2');
        self::assertNotNull($again);
        self::assertTrue($id->equals($again));
        self::assertTrue($id->equals(UruguayCedulaDeIdentidad::parse(UruguayCedulaDeIdentidad::compact('1.234.567-2'))));
        self::assertFalse($id->equals($id->value()));
        self::assertSame('"12345672"', json_encode($id, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
    }

    #[DataProvider('worked')]
    public function testWorkedExamples(string $value, ?ErrorKind $expected): void
    {
        $this->expect($value, $expected);
        self::assertSame($expected === null, UruguayCedulaDeIdentidad::isValid($value));
        if ($expected === null) {
            self::assertSame(UruguayCedulaDeIdentidad::compact($value), UruguayCedulaDeIdentidad::parse($value)->value());
        } else {
            try {
                UruguayCedulaDeIdentidad::parse($value);
                self::fail('parse accepted an invalid value');
            } catch (IdentifierException $e) {
                self::assertSame($expected, $e->kind());
            }
            self::assertNull(UruguayCedulaDeIdentidad::tryParse($value));
        }
    }

    #[DataProvider('worked')]
    public function testCompactIsIdempotent(string $value, ?ErrorKind $expected): void
    {
        $once = UruguayCedulaDeIdentidad::compact($value);
        self::assertSame($once, UruguayCedulaDeIdentidad::compact($once));
        $this->expect($once, $expected);
    }

    public function testValidationIsTotal(): void
    {
        $chars = preg_split('//u', '1.234.567-2', -1, PREG_SPLIT_NO_EMPTY);
        self::assertIsArray($chars);
        $n = count($chars);
        $values = [];
        for ($i = 0; $i < $n; $i++) {
            foreach (['é', '€', '𝟘', "\0", 'a', 'Z', '-', ' '] as $replacement) {
                $copy = $chars;
                $copy[$i] = $replacement;
                $values[] = implode('', $copy);
            }
        }
        for ($i = 0; $i + 1 < $n; $i++) {
            foreach (['é', 'ß', 'Ñ', '𝟘'] as $replacement) {
                $values[] = implode('', array_slice($chars, 0, $i)) . $replacement . implode('', array_slice($chars, $i + 2));
            }
        }
        for ($k = 0; $k < 40; $k++) {
            foreach (['0', '9', 'A', 'é', '€', '§'] as $c) {
                $values[] = str_repeat($c, $k);
            }
        }
        // Invalid UTF-8 is a PHP string too.
        $values[] = "\xff\xfe";
        foreach ($values as $value) {
            $result = UruguayCedulaDeIdentidad::validate($value);
            self::assertSame($result === null, UruguayCedulaDeIdentidad::isValid($value));
            $once = UruguayCedulaDeIdentidad::compact($value);
            self::assertSame($once, UruguayCedulaDeIdentidad::compact($once));
            self::assertSame($result, UruguayCedulaDeIdentidad::validate($once));
        }
    }

    public function testErrorsNameTheRuleAndNeverEchoTheInput(): void
    {
        $this->expect('§.234.567-2', ErrorKind::Characters);
        try {
            UruguayCedulaDeIdentidad::parse('§.234.567-2');
            self::fail('parse accepted an invalid value');
        } catch (IdentifierException $e) {
            self::assertSame(ErrorKind::Characters, $e->kind());
            self::assertSame(ErrorKind::Characters->description(), $e->getMessage());
            self::assertStringNotContainsString('§', $e->getMessage());
        }
        self::assertSame('the check digit or check letter does not match', ErrorKind::Checksum->description());
        self::assertSame(
            [ErrorKind::Characters, ErrorKind::Length, ErrorKind::Checksum, ErrorKind::Date, ErrorKind::Structure],
            ErrorKind::cases(),
        );
        foreach (ErrorKind::cases() as $kind) {
            self::assertSame($kind->name, $kind->value);
        }
    }

    // Scheme-specific cases, ported from the Rust crate's tests.

    public function testChecksSixAndSevenDigitBodies(): void
    {
        $this->expect('1.234.567-2', null);
        $this->expect('123.456-1', null);
        $this->expect('123.456-2', ErrorKind::Checksum);
    }
}
