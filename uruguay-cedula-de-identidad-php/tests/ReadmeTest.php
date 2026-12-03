<?php

// The README's code examples, run as tests (with checked output) so that the README cannot drift
// from the code. Generated from the same snippets as the README.

declare(strict_types=1);

namespace PublicProjects\UruguayCedulaDeIdentidad\Tests;

use PHPUnit\Framework\TestCase;
use PublicProjects\UruguayCedulaDeIdentidad\ErrorKind;
use PublicProjects\UruguayCedulaDeIdentidad\IdentifierException;
use PublicProjects\UruguayCedulaDeIdentidad\UruguayCedulaDeIdentidad;

final class ReadmeTest extends TestCase
{
    /**
     * README: 1. Validate what the user typed
     */
    public function testTutorial1(): void
    {
        $this->expectOutputString("accepted\u{a}");

        $typed = '1.234.567-2';
        if (UruguayCedulaDeIdentidad::validate($typed) === null) {
            // Accept the value.
            echo "accepted\n";
        }
    }

    /**
     * README: 2. Tell the user what is wrong
     */
    public function testTutorial2(): void
    {
        $this->expectOutputString("This number contains characters that are not allowed.\u{a}");

        $message = fn (ErrorKind $error): string => match ($error) {
            ErrorKind::Characters => 'This number contains characters that are not allowed.',
            ErrorKind::Length => 'This number has the wrong number of characters.',
            ErrorKind::Checksum => 'This number looks mistyped: its check digit does not match.',
            ErrorKind::Date => 'The date of birth in this number is not a real date.',
            ErrorKind::Structure => 'This number does not follow the issuing rules.',
        };

        $error = UruguayCedulaDeIdentidad::validate('§.234.567-2');
        if ($error !== null) {
            echo $message($error), "\n";
        }
    }

    /**
     * README: 3. Keep the validated value
     */
    public function testTutorial3(): void
    {
        $this->expectOutputString("12345672\u{a}stored 8 characters\u{a}");

        $id = UruguayCedulaDeIdentidad::parse('1.234.567-2');
        echo $id, "\n";
        echo 'stored ', strlen($id->value()), " characters\n";
    }

    /**
     * README: 4. Normalize before storing
     */
    public function testTutorial4(): void
    {
        $this->expectOutputString("12345672\u{a}");

        echo UruguayCedulaDeIdentidad::compact('1.234.567-2'), "\n";
    }

    /**
     * README: 5. Check many values at once
     */
    public function testTutorial5(): void
    {
        $this->expectOutputString("1 2\u{a}");

        $inputs = ['1.234.567-2', '§.234.567-2', ''];
        $accepted = array_values(array_filter($inputs, UruguayCedulaDeIdentidad::isValid(...)));
        $problems = count($inputs) - count($accepted);
        echo count($accepted), ' ', $problems, "\n";
    }

    /**
     * README: 6. Catch an invalid value
     */
    public function testTutorial6(): void
    {
        $this->expectOutputString("Characters\u{a}characters that cannot appear in this identifier\u{a}null\u{a}");

        try {
            UruguayCedulaDeIdentidad::parse('§.234.567-2');
        } catch (IdentifierException $e) {
            echo $e->kind()->name, "\n";
            echo $e->getMessage(), "\n";
        }
        echo UruguayCedulaDeIdentidad::tryParse('§.234.567-2') === null ? 'null' : 'parsed', "\n";
    }
}
