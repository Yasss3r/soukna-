<?php
declare(strict_types=1);

echo "==========================================\n";
echo "E-Commerce Database Setup & Migration Tool\n";
echo "==========================================\n";

$envFile = __DIR__ . '/.env';
if (file_exists($envFile)) {
    $lines = file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        $line = trim($line);
        if ($line === '' || str_starts_with($line, '#')) continue;
        $parts = explode('=', $line, 2);
        if (count($parts) === 2) {
            $k = trim($parts[0]);
            $v = trim($parts[1], "\"'");
            if (getenv($k) === false) {
                putenv("{$k}={$v}");
            }
        }
    }
}

$driver = getenv('DB_DRIVER') ?: 'mysql';

$schemaFile = __DIR__ . '/../database/schema.sql';
$seedFile = __DIR__ . '/../database/seed.sql';

if (!file_exists($schemaFile) || !file_exists($seedFile)) {
    echo "Error: schema.sql or seed.sql not found in database/ directory.\n";
    exit(1);
}

try {
    if ($driver === 'sqlite') {
        $dbPath = getenv('DB_PATH') ?: __DIR__ . '/../database/ecommerce.sqlite';
        $dbDir = dirname($dbPath);
        if (!is_dir($dbDir)) {
            mkdir($dbDir, 0755, true);
        }

        echo "Configuring SQLite database at: {$dbPath}\n";
        $pdo = new PDO("sqlite:" . $dbPath);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->exec("PRAGMA foreign_keys = ON;");

        echo "Creating SQLite tables...\n";
        $pdo->exec("
            DROP TABLE IF EXISTS order_items;
            DROP TABLE IF EXISTS orders;
            DROP TABLE IF EXISTS product_images;
            DROP TABLE IF EXISTS products;
            DROP TABLE IF EXISTS categories;
            DROP TABLE IF EXISTS admins;
            DROP TABLE IF EXISTS settings;

            CREATE TABLE admins (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE categories (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                slug TEXT NOT NULL UNIQUE,
                description TEXT NULL,
                image_url TEXT NULL,
                is_active INTEGER DEFAULT 1,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE products (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                category_id INTEGER NULL,
                name TEXT NOT NULL,
                slug TEXT NOT NULL UNIQUE,
                description TEXT NULL,
                price REAL NOT NULL,
                old_price REAL NULL,
                stock_quantity INTEGER DEFAULT 0,
                is_featured INTEGER DEFAULT 0,
                is_active INTEGER DEFAULT 1,
                main_image TEXT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
            );

            CREATE TABLE product_images (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                product_id INTEGER NOT NULL,
                image_url TEXT NOT NULL,
                image_type TEXT DEFAULT 'gallery',
                sort_order INTEGER DEFAULT 0,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
            );

            CREATE TABLE orders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                order_reference TEXT NOT NULL UNIQUE,
                customer_name TEXT NOT NULL,
                customer_phone TEXT NOT NULL,
                customer_email TEXT NULL,
                delivery_address TEXT NOT NULL,
                city TEXT NOT NULL,
                delivery_method TEXT DEFAULT 'home_delivery',
                notes TEXT NULL,
                subtotal REAL NOT NULL,
                delivery_fee REAL DEFAULT 0.00,
                total_amount REAL NOT NULL,
                status TEXT DEFAULT 'pending',
                admin_notes TEXT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE order_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                order_id INTEGER NOT NULL,
                product_id INTEGER NULL,
                product_name TEXT NOT NULL,
                product_price REAL NOT NULL,
                quantity INTEGER NOT NULL,
                subtotal REAL NOT NULL,
                product_image TEXT NULL,
                FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
                FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
            );

            CREATE TABLE settings (
                key TEXT PRIMARY KEY,
                value TEXT NULL,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );
        ");

        echo "Seeding demo data into SQLite...\n";
        $seedSql = file_get_contents($seedFile);
        // SQLite uses datetime('now', '-3 days') instead of DATE_SUB(NOW(), INTERVAL 3 DAY)
        $seedSql = str_replace("DATE_SUB(NOW(), INTERVAL 3 DAY)", "datetime('now', '-3 days')", $seedSql);
        $seedSql = str_replace("DATE_SUB(NOW(), INTERVAL 1 DAY)", "datetime('now', '-1 day')", $seedSql);
        $seedSql = str_replace("NOW()", "datetime('now')", $seedSql);

        $pdo->exec($seedSql);

    } else {
        $host = getenv('DB_HOST') ?: '127.0.0.1';
        $port = getenv('DB_PORT') ?: '3306';
        $dbName = getenv('DB_NAME') ?: 'ecommerce_db';
        $user = getenv('DB_USER') ?: 'root';
        $pass = getenv('DB_PASS') !== false ? getenv('DB_PASS') : '';

        echo "Connecting to MySQL server on {$host}:{$port}...\n";
        $rootPdo = new PDO("mysql:host={$host};port={$port}", $user, $pass, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
        ]);

        echo "Ensuring database `{$dbName}` exists...\n";
        $rootPdo->exec("CREATE DATABASE IF NOT EXISTS `{$dbName}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;");

        $pdo = new PDO("mysql:host={$host};port={$port};dbname={$dbName};charset=utf8mb4", $user, $pass, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
        ]);

        echo "Importing schema from {$schemaFile}...\n";
        $schemaSql = file_get_contents($schemaFile);
        $pdo->exec($schemaSql);

        echo "Importing seed data from {$seedFile}...\n";
        $seedSql = file_get_contents($seedFile);
        $pdo->exec($seedSql);
    }

    echo "\n>>> Database migration and seeding completed successfully! <<<\n";
    echo "Default Admin: admin@store.local\n";
    echo "Default Password: admin123\n";

} catch (Exception $e) {
    echo "\n[ERROR] Migration failed: " . $e->getMessage() . "\n";
    echo "Please ensure MySQL service is running or check your database credentials in backend/.env\n";
    exit(1);
}
