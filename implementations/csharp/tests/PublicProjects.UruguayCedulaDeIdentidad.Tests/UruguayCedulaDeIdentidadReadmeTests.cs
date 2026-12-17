// The README's code examples, run as tests so that the README cannot drift from the code.
// Generated from the same snippets as the README.
using System.Linq;
using Xunit;

namespace PublicProjects.Tests;

public class UruguayCedulaDeIdentidadReadmeTests
{
    /// <summary>README: 1. Validate what the user typed</summary>
    [Fact]
    public void Tutorial1()
    {
        var typed = "1.234.567-2";
        if (UruguayCedulaDeIdentidad.Validate(typed) is null)
        {
            // Accept the value.
        }
        Assert.True(UruguayCedulaDeIdentidad.IsValid(typed));
    }

    /// <summary>README: 2. Tell the user what is wrong</summary>
    [Fact]
    public void Tutorial2()
    {
        static string Message(UruguayCedulaDeIdentidadError error) => error switch
        {
                UruguayCedulaDeIdentidadError.Characters => "This number contains characters that are not allowed.",
                UruguayCedulaDeIdentidadError.Length => "This number has the wrong number of characters.",
                UruguayCedulaDeIdentidadError.Checksum => "This number looks mistyped: its check digit does not match.",
                UruguayCedulaDeIdentidadError.Date => "The date of birth in this number is not a real date.",
                UruguayCedulaDeIdentidadError.Structure => "This number does not follow the issuing rules.",
            _ => "This number is not valid.",
        };

        var error = UruguayCedulaDeIdentidad.Validate("\u00a7.234.567-2");
        Assert.Equal("This number contains characters that are not allowed.", error is { } e ? Message(e) : "");
    }

    /// <summary>README: 3. Keep the validated value</summary>
    [Fact]
    public void Tutorial3()
    {
        static string Record(UruguayCedulaDeIdentidad id) => $"stored {id.Value.Length} characters";

        var id = UruguayCedulaDeIdentidad.Parse("1.234.567-2");
        Assert.Equal("12345672", id.Value);
        Assert.Equal("stored 8 characters", Record(id));
    }

    /// <summary>README: 4. Normalize before storing</summary>
    [Fact]
    public void Tutorial4()
    {
        Assert.Equal("12345672", UruguayCedulaDeIdentidad.Compact("1.234.567-2"));
    }

    /// <summary>README: 5. Check many values at once</summary>
    [Fact]
    public void Tutorial5()
    {
        string[] inputs = ["1.234.567-2", "\u00a7.234.567-2", ""];
        var accepted = inputs.Where(UruguayCedulaDeIdentidad.IsValid).ToArray();
        Assert.Equal(new[] { "1.234.567-2" }, accepted);

        var problems = inputs.Select(UruguayCedulaDeIdentidad.Validate).Where(error => error is not null).ToArray();
        Assert.Equal(2, problems.Length);
    }

    /// <summary>README: 6. Catch an invalid value</summary>
    [Fact]
    public void Tutorial6()
    {
        var thrown = Assert.Throws<UruguayCedulaDeIdentidadException>(() => UruguayCedulaDeIdentidad.Parse("\u00a7.234.567-2"));
        Assert.Equal(UruguayCedulaDeIdentidadError.Characters, thrown.Error);
        Assert.False(UruguayCedulaDeIdentidad.TryParse("\u00a7.234.567-2", out _));
    }
}
