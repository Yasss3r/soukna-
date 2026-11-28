<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/Response.php';

class SettingsController {
    // Public: Store configuration
    public static function get(): void {
        $db = Database::getConnection();
        $stmt = $db->query('SELECT `key`, `value` FROM settings');
        $rows = $stmt->fetchAll();

        $settings = [];
        foreach ($rows as $row) {
            $settings[$row['key']] = $row['value'];
        }

        // Numeric parsing
        if (isset($settings['delivery_fee'])) {
            $settings['delivery_fee'] = (float)$settings['delivery_fee'];
        }
        if (isset($settings['free_delivery_threshold'])) {
            $settings['free_delivery_threshold'] = (float)$settings['free_delivery_threshold'];
        }

        Response::json($settings);
    }

    // Admin: Update settings in batch
    public static function update(): void {
        $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;

        if (!is_array($input) || empty($input)) {
            Response::error('No settings provided to update.', 400);
        }

        $db = Database::getConnection();

        $stmt = $db->prepare('
            INSERT INTO settings (`key`, `value`)
            VALUES (?, ?)
            ON DUPLICATE KEY UPDATE `value` = VALUES(`value`)
        ');

        // Note: For SQLite compatibility in case SQLite is used:
        $driver = $db->getAttribute(PDO::ATTR_DRIVER_NAME);
        if ($driver === 'sqlite') {
            $stmt = $db->prepare('
                INSERT INTO settings (`key`, `value`)
                VALUES (?, ?)
                ON CONFLICT(`key`) DO UPDATE SET `value` = excluded.value
            ');
        }

        foreach ($input as $key => $value) {
            if (is_string($key) && $key !== '') {
                $valStr = is_scalar($value) ? (string)$value : json_encode($value);
                $stmt->execute([$key, $valStr]);
            }
        }

        self::get();
    }
}
