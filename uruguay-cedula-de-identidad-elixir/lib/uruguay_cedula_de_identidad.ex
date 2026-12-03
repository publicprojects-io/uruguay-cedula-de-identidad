defmodule PublicProjects.UruguayCedulaDeIdentidad do
  @moduledoc ~S"""
  Validates the Identity Card Number of Uruguay (Cédula de Identidad).

  Six or seven digits plus a trailing check digit, written 1.234.567-2. The body is left-padded
  with zeros to seven digits, multiplied by the weights 2,9,8,7,6,3,4 and summed, and the check
  digit is the amount that brings the sum to the next multiple of 10 (0 when it already is one).

  Six or seven digits and a check digit: the digits, left-padded to seven, times 2 9 8 7 6 3 4,
  and 10 minus the sum modulo 10.

  The rules are tried in order and the first one broken is reported:

  * `:characters`: a character outside the identifier's alphabet, such as a letter where only
    digits belong, a lower-case letter, or a symbol.
  * `:length`: too few or too many characters once separators are removed.
  * `:checksum`: the check digit or check letter does not match the rest of the number, which
    usually means a typing mistake.

  Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A value
  that passes is well formed; it does not prove that the identifier was issued.

  ## Examples

      iex> PublicProjects.UruguayCedulaDeIdentidad.validate("1.234.567-2")
      :ok
      iex> PublicProjects.UruguayCedulaDeIdentidad.validate("§.234.567-2")
      {:error, :characters}
      iex> PublicProjects.UruguayCedulaDeIdentidad.compact("1.234.567-2")
      "12345672"

  This module is the Elixir twin of the Rust crate `uruguay-cedula-de-identidad`: same rules, same
  error kinds, same worked examples. The contract is in `spec/index.md`.
  """

  @enforce_keys [:value]
  defstruct [:value]

  @typedoc """
  A Identity Card Number (Uruguay) that has passed `validate/1`, held in its compact form. Make
  one with `parse/1` or `parse!/1`; two spellings of one identifier give equal structs.
  """
  @type t :: %__MODULE__{value: String.t()}

  @typedoc """
  Why an identifier failed validation: which rule it broke. The kinds are the same in every
  identifier package of this family, and match the Rust crates' `Error` variants:

  * `:characters`: Characters that cannot appear in this identifier. For this identifier: a
    character outside the identifier's alphabet, such as a letter where only digits belong, a
    lower-case letter, or a symbol.
  * `:length`: The wrong number of characters. For this identifier: too few or too many characters
    once separators are removed.
  * `:checksum`: The check digit or check letter does not match. For this identifier: the check
    digit or check letter does not match the rest of the number, which usually means a typing
    mistake.
  * `:date`: An embedded date of birth that is not a real calendar date. Never reported by this
    identifier; it exists so that every identifier package has the same error kinds.
  * `:structure`: Another structural rule of the scheme (an unassigned prefix, a reserved block,
    an impossible serial). Never reported by this identifier; it exists so that every identifier
    package has the same error kinds.
  """
  @type kind :: :characters | :length | :checksum | :date | :structure

  defmodule Error do
    @moduledoc """
    Raised by `PublicProjects.UruguayCedulaDeIdentidad.parse!/1` when a value fails validation.
    The `:kind` field is the rule broken; the message is
    `PublicProjects.UruguayCedulaDeIdentidad.describe(kind)` and never contains any part of the
    input, so it is safe to log.
    """
    defexception [:kind]

    @type t :: %__MODULE__{kind: PublicProjects.UruguayCedulaDeIdentidad.kind()}

    @impl true
    def message(%__MODULE__{kind: kind}),
      do: PublicProjects.UruguayCedulaDeIdentidad.describe(kind)
  end

  @doc ~S"""
  Validates a Identity Card Number (Uruguay). The value is first reduced to its compact form; the
  rules then run in order and the first one broken is returned as `{:error, kind}`. Returns `:ok`
  when every rule passes. A passing value is well formed; it is not proof that the identifier was
  issued.

  ## Examples

      iex> PublicProjects.UruguayCedulaDeIdentidad.validate("1.234.567-2")
      :ok
      iex> PublicProjects.UruguayCedulaDeIdentidad.validate("§.234.567-2")
      {:error, :characters}
  """
  @spec validate(String.t()) :: :ok | {:error, kind()}
  def validate(value) when is_binary(value) do
    # Separators are removed first, then the identifier's own rules run on what remains.
    validate_compact(compact_unchecked(value))
  end

  @doc ~S"""
  Returns `true` when `validate/1` accepts the identifier.

  ## Examples

      iex> PublicProjects.UruguayCedulaDeIdentidad.valid?("1.234.567-2")
      true
      iex> PublicProjects.UruguayCedulaDeIdentidad.valid?("")
      false
  """
  @spec valid?(String.t()) :: boolean()
  def valid?(value) when is_binary(value), do: validate(value) == :ok

  @doc ~S"""
  Returns the form that is validated and stored. The identifier with its separators (space, dot,
  dash, slash) removed; nothing else is touched. It never fails: validation, not normalization,
  decides whether a value is acceptable. Applying it twice gives the same result as applying it
  once.

  ## Examples

      iex> PublicProjects.UruguayCedulaDeIdentidad.compact("1.234.567-2")
      "12345672"
  """
  @spec compact(String.t()) :: String.t()
  def compact(value) when is_binary(value), do: compact_unchecked(value)

  @doc ~S"""
  Returns the fixed, lower-case description of an error kind, the same text as the Rust crate's
  `Display`. It never contains any part of the input.

  ## Examples

      iex> PublicProjects.UruguayCedulaDeIdentidad.describe(:checksum)
      "the check digit or check letter does not match"
  """
  @spec describe(kind()) :: String.t()
  def describe(:characters), do: "characters that cannot appear in this identifier"

  def describe(:length), do: "the wrong number of characters"

  def describe(:checksum), do: "the check digit or check letter does not match"

  def describe(:date), do: "an embedded date that is not a real calendar date"

  def describe(:structure), do: "a structural rule of the scheme is broken"

  @doc ~S"""
  Validates the identifier and keeps its compact form in a `PublicProjects.UruguayCedulaDeIdentidad` struct.

  ## Examples

      iex> PublicProjects.UruguayCedulaDeIdentidad.parse("1.234.567-2")
      {:ok, %PublicProjects.UruguayCedulaDeIdentidad{value: "12345672"}}
      iex> PublicProjects.UruguayCedulaDeIdentidad.parse("§.234.567-2")
      {:error, :characters}
  """
  @spec parse(String.t()) :: {:ok, t()} | {:error, kind()}
  def parse(value) when is_binary(value) do
    case validate(value) do
      :ok -> {:ok, %__MODULE__{value: compact_unchecked(value)}}
      {:error, kind} -> {:error, kind}
    end
  end

  @doc ~S"""
  Like `parse/1`, but returns the struct itself and raises `PublicProjects.UruguayCedulaDeIdentidad.Error` when the value
  is not valid.

  ## Examples

      iex> to_string(PublicProjects.UruguayCedulaDeIdentidad.parse!("1.234.567-2"))
      "12345672"
      iex> PublicProjects.UruguayCedulaDeIdentidad.parse!("§.234.567-2")
      ** (PublicProjects.UruguayCedulaDeIdentidad.Error) characters that cannot appear in this identifier
  """
  @spec parse!(String.t()) :: t()
  def parse!(value) when is_binary(value) do
    case parse(value) do
      {:ok, id} -> id
      {:error, kind} -> raise Error, kind: kind
    end
  end

  defimpl String.Chars do
    def to_string(%{value: value}), do: value
  end

  # -------------------------------------------------------------------------------------------
  # The validator. It receives the compact form and applies the scheme's rules in order,
  # returning the first rule broken as {:error, kind}, or :ok when every rule passes. It
  # returns exactly what the Rust crate's validator returns for the same input.

  defp validate_compact(s) do
    # Older cédulas have six body digits and newer ones seven; with the check digit that is
    # seven or eight digits in all.
    with :ok <- check_digits(s, [7, 8]) do
      n = byte_size(s)
      # The body is everything but the last (check) digit.
      body = digits_of(binary_part(s, 0, n - 1))
      # A six-digit body is left-padded with a zero so that it lines up with the seven weights.
      body = List.duplicate(0, max(0, 7 - length(body))) ++ body
      # The check digit is 10 minus the weighted sum (weights 2 9 8 7 6 3 4) modulo 10; the outer
      # % 10 turns a result of 10 into 0.
      check = rem(10 - rem(weighted_sum(body, [2, 9, 8, 7, 6, 3, 4]), 10), 10)
      # Compare with the last digit as given; a mismatch is Checksum.
      if check == number(binary_part(s, n - 1, 1)), do: :ok, else: {:error, :checksum}
    end
  end

  # Removes separators; see compact/1.
  defp compact_unchecked(value) do
    strip_separators(value)
  end

  # -------------------------------------------------------------------------------------------
  # Private helpers. Each identifier package carries its own copy of the helpers it uses, so
  # the packages share no code and have no dependencies.

  # The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
  # The separators are ASCII, so working on bytes leaves every multi-byte character intact.
  defp strip_separators(value) do
    for <<b <- value>>, b not in [?\s, ?., ?-, ?/], into: "", do: <<b>>
  end

  # True when `s` is non-empty and every byte is an ASCII digit.
  defp is_digits(s) do
    s != "" and Enum.all?(:binary.bin_to_list(s), &(&1 in ?0..?9))
  end

  # Every byte a digit (else :characters), and one of the allowed lengths (else :length).
  defp check_digits(s, lengths) do
    cond do
      not is_digits(s) -> {:error, :characters}
      byte_size(s) not in lengths -> {:error, :length}
      true -> :ok
    end
  end

  # The value of each byte of an all-digit string, as a list.
  defp digits_of(s) do
    for <<b <- s>>, do: rem(b + 208, 256)
  end

  # The decimal value of an all-digit string; long input saturates at 2^64 - 1, as Rust's u64.
  defp number(s) do
    for <<b <- s>>, reduce: 0 do
      n -> min(n * 10 + rem(b + 208, 256), 18_446_744_073_709_551_615)
    end
  end

  # The sum of each digit times its weight, over as many digits as there are weights.
  defp weighted_sum(digits, weights) do
    digits |> Enum.zip(weights) |> Enum.map(fn {d, w} -> d * w end) |> Enum.sum()
  end
end
