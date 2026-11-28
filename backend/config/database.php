<?php
declare(strict_types=1);

class Database {
    private static ?PDO $instance = null;

    public static function getConnection(): PDO {
        if (self::$instance !== null) {
            return self::$instance;
        }

        self::loadEnv();

        $driver = getenv('DB_DRIVER') ?: 'mysql';

        $resolveSqlitePath = function(): string {
            $raw = getenv('DB_PATH');
            $projectRoot = dirname(__DIR__, 2);
            if ($raw) {
                if (file_exists($raw)) return $raw;
                $cleaned = str_replace(['../', '..\\'], '', $raw);
                $cand1 = $projectRoot . '/' . ltrim($cleaned, '/\\');
                if (file_exists($cand1)) return $cand1;
                $cand2 = dirname(__DIR__) . '/' . ltrim($raw, '/\\');
                if (file_exists($cand2)) return $cand2;
            }
            return $projectRoot . '/database/ecommerce.sqlite';
        };

        try {
            if ($driver === 'sqlite') {
                $dbPath = $resolveSqlitePath();
                self::$instance = new PDO("sqlite:" . $dbPath);
                self::$instance->exec("PRAGMA foreign_keys = ON;");
            } else {
                $host = getenv('DB_HOST') ?: '127.0.0.1';
                $port = getenv('DB_PORT') ?: '3306';
                $dbName = getenv('DB_NAME') ?: 'ecommerce_db';
                $user = getenv('DB_USER') ?: 'root';
                $pass = getenv('DB_PASS') !== false ? getenv('DB_PASS') : '';
                $charset = 'utf8mb4';

                try {
                    $dsn = "mysql:host={$host};port={$port};dbname={$dbName};charset={$charset}";
                    self::$instance = new PDO($dsn, $user, $pass, [
                        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                        PDO::ATTR_EMULATE_PREPARES => false,
                        PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES {$charset} COLLATE utf8mb4_unicode_ci"
                    ]);
                } catch (PDOException $mysqlEx) {
                    // Graceful fallback to SQLite if SQLite database exists
                    $sqlitePath = $resolveSqlitePath();
                    if (file_exists($sqlitePath)) {
                        self::$instance = new PDO("sqlite:" . $sqlitePath);
                        self::$instance->exec("PRAGMA foreign_keys = ON;");
                    } else {
                        throw $mysqlEx;
                    }
                }
            }

            self::$instance->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            self::$instance->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);

            return self::$instance;
        } catch (PDOException $e) {
            // Provide helpful diagnostics if MySQL server is not running
            header('Content-Type: application/json; charset=UTF-8');
            http_response_code(500);
            echo json_encode([
                'success' => false,
                'message' => 'Database connection failed: ' . $e->getMessage(),
                'hint' => 'Check your database server is running and .env configuration is correct.'
            ]);
            exit;
        }
    }

    public static function loadEnv(): void {
        $envFile = __DIR__ . '/../.env';
        if (!file_exists($envFile)) {
            $envFile = __DIR__ . '/../../.env';
        }

        if (file_exists($envFile)) {
            $lines = file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
            foreach ($lines as $line) {
                $line = trim($line);
                if ($line === '' || str_starts_with($line, '#')) {
                    continue;
                }
                $parts = explode('=', $line, 2);
                if (count($parts) === 2) {
                    $key = trim($parts[0]);
                    $val = trim($parts[1]);
                    // Strip optional quotes
                    $val = trim($val, "\"'");
                    if (getenv($key) === false) {
                        putenv("{$key}={$val}");
                        $_ENV[$key] = $val;
                    }
                }
            }
        }
    }
}
