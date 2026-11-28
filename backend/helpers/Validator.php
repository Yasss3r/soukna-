<?php
declare(strict_types=1);

class Validator {
    private array $data;
    private array $errors = [];

    public function __construct(array $data) {
        $this->data = $data;
    }

    public static function make(array $data): self {
        return new self($data);
    }

    public static function sanitize(mixed $value): mixed {
        if (is_string($value)) {
            return htmlspecialchars(trim($value), ENT_QUOTES, 'UTF-8');
        }
        if (is_array($value)) {
            return array_map([self::class, 'sanitize'], $value);
        }
        return $value;
    }

    public function required(string $field, string $label = ''): self {
        $name = $label ?: $field;
        if (!isset($this->data[$field]) || trim((string)$this->data[$field]) === '') {
            $this->errors[$field][] = "{$name} is required.";
        }
        return $this;
    }

    public function email(string $field, string $label = ''): self {
        $name = $label ?: $field;
        if (isset($this->data[$field]) && trim((string)$this->data[$field]) !== '') {
            if (!filter_var($this->data[$field], FILTER_VALIDATE_EMAIL)) {
                $this->errors[$field][] = "{$name} must be a valid email address.";
            }
        }
        return $this;
    }

    public function numeric(string $field, string $label = ''): self {
        $name = $label ?: $field;
        if (isset($this->data[$field]) && !is_numeric($this->data[$field])) {
            $this->errors[$field][] = "{$name} must be a numeric value.";
        }
        return $this;
    }

    public function min(string $field, float $min, string $label = ''): self {
        $name = $label ?: $field;
        if (isset($this->data[$field]) && is_numeric($this->data[$field])) {
            if ((float)$this->data[$field] < $min) {
                $this->errors[$field][] = "{$name} must be at least {$min}.";
            }
        }
        return $this;
    }

    public function in(string $field, array $allowed, string $label = ''): self {
        $name = $label ?: $field;
        if (isset($this->data[$field]) && !in_array($this->data[$field], $allowed, true)) {
            $allowedStr = implode(', ', $allowed);
            $this->errors[$field][] = "{$name} must be one of: {$allowedStr}.";
        }
        return $this;
    }

    public function passes(): bool {
        return empty($this->errors);
    }

    public function fails(): bool {
        return !empty($this->errors);
    }

    public function getErrors(): array {
        return $this->errors;
    }

    public function getFirstError(): string {
        foreach ($this->errors as $fieldErrors) {
            if (!empty($fieldErrors)) {
                return $fieldErrors[0];
            }
        }
        return 'Validation failed.';
    }
}
