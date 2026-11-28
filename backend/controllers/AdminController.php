<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/Response.php';
require_once __DIR__ . '/../helpers/Validator.php';
require_once __DIR__ . '/../helpers/JWT.php';

class AdminController {
    // Admin Login
    public static function login(): void {
        $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;

        $v = Validator::make($input)
            ->required('email', 'Email address')
            ->email('email', 'Email address')
            ->required('password', 'Password');

        if ($v->fails()) {
            Response::error($v->getFirstError(), 422, $v->getErrors());
        }

        $email = trim($input['email']);
        $password = (string)$input['password'];

        $db = Database::getConnection();
        $stmt = $db->prepare('SELECT id, name, email, password_hash FROM admins WHERE email = ? LIMIT 1');
        $stmt->execute([$email]);
        $admin = $stmt->fetch();

        if (!$admin || !password_verify($password, $admin['password_hash'])) {
            Response::error('Invalid email or password.', 401);
        }

        $tokenPayload = [
            'admin_id' => (int)$admin['id'],
            'email' => $admin['email'],
            'name' => $admin['name']
        ];
        $token = JWT::encode($tokenPayload);

        Response::json([
            'token' => $token,
            'admin' => [
                'id' => (int)$admin['id'],
                'name' => $admin['name'],
                'email' => $admin['email']
            ]
        ], 200, 'Login successful.');
    }

    // Current Admin Info
    public static function me(array $admin): void {
        Response::json($admin);
    }

    // Change Admin Password
    public static function changePassword(array $admin): void {
        $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;

        $v = Validator::make($input)
            ->required('current_password', 'Current password')
            ->required('new_password', 'New password');

        if ($v->fails()) {
            Response::error($v->getFirstError(), 422, $v->getErrors());
        }

        $currentPassword = (string)$input['current_password'];
        $newPassword = (string)$input['new_password'];

        if (strlen($newPassword) < 6) {
            Response::error('New password must be at least 6 characters long.', 422);
        }

        $db = Database::getConnection();
        $stmt = $db->prepare('SELECT password_hash FROM admins WHERE id = ? LIMIT 1');
        $stmt->execute([$admin['id']]);
        $row = $stmt->fetch();

        if (!$row || !password_verify($currentPassword, $row['password_hash'])) {
            Response::error('Current password is incorrect.', 422);
        }

        $newHash = password_hash($newPassword, PASSWORD_BCRYPT);
        $updateStmt = $db->prepare('UPDATE admins SET password_hash = ? WHERE id = ?');
        $updateStmt->execute([$newHash, $admin['id']]);

        Response::json(null, 200, 'Password updated successfully.');
    }

    // Dashboard Analytics Overview
    public static function dashboard(): void {
        $db = Database::getConnection();

        // Total products count
        $totalProducts = (int)$db->query('SELECT COUNT(*) FROM products')->fetchColumn();

        // Orders breakdown
        $ordersStats = $db->query("
            SELECT
                COUNT(*) as total_orders,
                SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_orders,
                SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) as confirmed_orders,
                SUM(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END) as shipped_orders,
                SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) as delivered_orders,
                SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled_orders,
                SUM(CASE WHEN status = 'delivered' THEN total_amount ELSE 0 END) as total_revenue
            FROM orders
        ")->fetch();

        // Recent 5 orders
        $recentOrders = $db->query('
            SELECT id, order_reference, customer_name, customer_phone, total_amount, status, created_at
            FROM orders
            ORDER BY id DESC
            LIMIT 5
        ')->fetchAll();

        foreach ($recentOrders as &$ro) {
            $ro['id'] = (int)$ro['id'];
            $ro['total_amount'] = (float)$ro['total_amount'];
        }

        // Low stock products (stock <= 5)
        $lowStock = $db->query('
            SELECT p.id, p.name, p.slug, p.stock_quantity, p.price, p.main_image, c.name as category_name
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id
            WHERE p.stock_quantity <= 5 AND p.is_active = 1
            ORDER BY p.stock_quantity ASC
            LIMIT 8
        ')->fetchAll();

        foreach ($lowStock as &$ls) {
            $ls['id'] = (int)$ls['id'];
            $ls['stock_quantity'] = (int)$ls['stock_quantity'];
            $ls['price'] = (float)$ls['price'];
        }

        Response::json([
            'stats' => [
                'total_products' => $totalProducts,
                'total_orders' => (int)($ordersStats['total_orders'] ?? 0),
                'pending_orders' => (int)($ordersStats['pending_orders'] ?? 0),
                'confirmed_orders' => (int)($ordersStats['confirmed_orders'] ?? 0),
                'shipped_orders' => (int)($ordersStats['shipped_orders'] ?? 0),
                'delivered_orders' => (int)($ordersStats['delivered_orders'] ?? 0),
                'cancelled_orders' => (int)($ordersStats['cancelled_orders'] ?? 0),
                'total_revenue' => (float)($ordersStats['total_revenue'] ?? 0.00)
            ],
            'recent_orders' => $recentOrders,
            'low_stock_products' => $lowStock
        ]);
    }
}
