<?php
declare(strict_types=1);

require_once __DIR__ . '/../helpers/Response.php';
require_once __DIR__ . '/../helpers/JWT.php';
require_once __DIR__ . '/../config/database.php';

class AuthMiddleware {
    public static function authenticate(): array {
        $header = null;
        if (isset($_SERVER['HTTP_AUTHORIZATION'])) {
            $header = $_SERVER['HTTP_AUTHORIZATION'];
        } elseif (function_exists('apache_request_headers')) {
            $headers = apache_request_headers();
            $header = $headers['Authorization'] ?? $headers['authorization'] ?? null;
        }

        if (!$header || !preg_match('/Bearer\s+(.*)$/i', $header, $matches)) {
            Response::error('Missing or invalid Authorization header. Please log in.', 401);
        }

        $token = $matches[1];
        $payload = JWT::decode($token);

        if (!$payload || !isset($payload['admin_id'])) {
            Response::error('Invalid or expired session token. Please log in again.', 401);
        }

        // Verify admin exists in DB
        $db = Database::getConnection();
        $stmt = $db->prepare('SELECT id, name, email FROM admins WHERE id = ? LIMIT 1');
        $stmt->execute([$payload['admin_id']]);
        $admin = $stmt->fetch();

        if (!$admin) {
            Response::error('Admin account no longer exists.', 401);
        }

        return $admin;
    }
}
