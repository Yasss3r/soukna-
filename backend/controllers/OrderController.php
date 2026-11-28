<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/Response.php';
require_once __DIR__ . '/../helpers/Validator.php';
require_once __DIR__ . '/../helpers/Mailer.php';

class OrderController {
    // Public: Place an order without an account (Cash on delivery / phone confirmation)
    public static function create(): void {
        $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;

        $v = Validator::make($input)
            ->required('customer_name', 'Full name')
            ->required('customer_phone', 'Phone number')
            ->required('city', 'City')
            ->email('customer_email', 'Email address');

        if ($v->fails()) {
            Response::error($v->getFirstError(), 422, $v->getErrors());
        }

        $items = $input['items'] ?? [];
        if (!is_array($items) || empty($items)) {
            Response::error('Your cart is empty. Please add items before submitting an order.', 422);
        }

        $customerName = trim($input['customer_name']);
        $customerPhone = trim($input['customer_phone']);
        $customerEmail = !empty($input['customer_email']) ? trim($input['customer_email']) : null;
        $deliveryAddress = !empty($input['delivery_address']) ? trim($input['delivery_address']) : '';
        $city = trim($input['city']);
        $deliveryMethod = in_array($input['delivery_method'] ?? '', ['home_delivery', 'store_pickup'], true)
            ? $input['delivery_method']
            : 'home_delivery';
        $notes = !empty($input['notes']) ? trim($input['notes']) : null;

        $db = Database::getConnection();

        // Retrieve settings for delivery fee
        $stmtSettings = $db->query("SELECT `key`, `value` FROM settings WHERE `key` IN ('delivery_fee', 'free_delivery_threshold')");
        $settingsMap = [];
        while ($row = $stmtSettings->fetch()) {
            $settingsMap[$row['key']] = $row['value'];
        }

        $baseDeliveryFee = isset($settingsMap['delivery_fee']) ? (float)$settingsMap['delivery_fee'] : 15.00;
        $freeThreshold = isset($settingsMap['free_delivery_threshold']) ? (float)$settingsMap['free_delivery_threshold'] : 150.00;

        try {
            $db->beginTransaction();

            $subtotal = 0.00;
            $validatedItems = [];

            // Verify each product in DB
            $forUpdate = ($db->getAttribute(PDO::ATTR_DRIVER_NAME) === 'mysql') ? ' FOR UPDATE' : '';
            $productStmt = $db->prepare("SELECT id, name, price, stock_quantity, main_image, is_active FROM products WHERE id = ?{$forUpdate}");

            foreach ($items as $item) {
                $productId = (int)($item['product_id'] ?? $item['id'] ?? 0);
                $quantity = max(1, (int)($item['quantity'] ?? 1));

                $productStmt->execute([$productId]);
                $product = $productStmt->fetch();

                if (!$product || !(bool)$product['is_active']) {
                    $db->rollBack();
                    Response::error("One of the products in your cart is no longer available.", 422);
                }

                if ((int)$product['stock_quantity'] < $quantity) {
                    $db->rollBack();
                    Response::error("Insufficient stock for '{$product['name']}'. Only {$product['stock_quantity']} left.", 422);
                }

                $price = (float)$product['price'];
                $itemSubtotal = $price * $quantity;
                $subtotal += $itemSubtotal;

                $validatedItems[] = [
                    'product_id' => $product['id'],
                    'name' => $product['name'],
                    'price' => $price,
                    'quantity' => $quantity,
                    'subtotal' => $itemSubtotal,
                    'main_image' => $product['main_image']
                ];
            }

            // Calculate delivery fee
            $deliveryFee = 0.00;
            if ($deliveryMethod === 'home_delivery') {
                if ($subtotal < $freeThreshold) {
                    $deliveryFee = $baseDeliveryFee;
                }
            }

            $totalAmount = $subtotal + $deliveryFee;

            // Generate unique human-readable order reference
            $year = date('Y');
            $randomCode = strtoupper(bin2hex(random_bytes(2)));
            $refNumber = rand(1000, 9999);
            $orderReference = "ORD-{$year}-{$refNumber}-{$randomCode}";

            // Insert into orders table
            $orderInsert = $db->prepare('
                INSERT INTO orders (
                    order_reference, customer_name, customer_phone, customer_email,
                    delivery_address, city, delivery_method, notes,
                    subtotal, delivery_fee, total_amount, status
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, "pending")
            ');
            $orderInsert->execute([
                $orderReference, $customerName, $customerPhone, $customerEmail,
                $deliveryAddress, $city, $deliveryMethod, $notes,
                $subtotal, $deliveryFee, $totalAmount
            ]);

            $orderId = (int)$db->lastInsertId();

            // Insert order items and deduct stock
            $itemInsert = $db->prepare('
                INSERT INTO order_items (
                    order_id, product_id, product_name, product_price, quantity, subtotal, product_image
                ) VALUES (?, ?, ?, ?, ?, ?, ?)
            ');

            $stockUpdate = $db->prepare('
                UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?
            ');

            foreach ($validatedItems as $item) {
                $itemInsert->execute([
                    $orderId,
                    $item['product_id'],
                    $item['name'],
                    $item['price'],
                    $item['quantity'],
                    $item['subtotal'],
                    $item['main_image']
                ]);

                $stockUpdate->execute([$item['quantity'], $item['product_id']]);
            }

            $db->commit();

            // Send notification email to the store owner via PHPMailer
            try {
                Mailer::sendNewOrderNotification([
                    'order_reference' => $orderReference,
                    'customer_name' => $customerName,
                    'customer_phone' => $customerPhone,
                    'customer_email' => $customerEmail,
                    'delivery_address' => $deliveryAddress,
                    'city' => $city,
                    'delivery_method' => $deliveryMethod,
                    'notes' => $notes,
                    'subtotal' => $subtotal,
                    'delivery_fee' => $deliveryFee,
                    'total_amount' => $totalAmount,
                ], $validatedItems);
            } catch (\Throwable $mailEx) {
                error_log('[OrderController] Email notification failure: ' . $mailEx->getMessage());
            }

            Response::json([
                'order_reference' => $orderReference,
                'customer_name' => $customerName,
                'customer_phone' => $customerPhone,
                'total_amount' => $totalAmount,
                'delivery_method' => $deliveryMethod,
                'notice' => 'Our team will call you to confirm your order.'
            ], 201, 'Order placed successfully! Our team will call you to confirm your order.');

        } catch (Exception $e) {
            if ($db->inTransaction()) {
                $db->rollBack();
            }
            Response::error('Failed to create order: ' . $e->getMessage(), 500);
        }
    }

    // Public: Get order summary by reference for order confirmation page
    public static function getByReference(string $reference): void {
        $db = Database::getConnection();

        $stmt = $db->prepare('
            SELECT id, order_reference, customer_name, customer_phone, customer_email,
                   delivery_address, city, delivery_method, notes,
                   subtotal, delivery_fee, total_amount, status, created_at
            FROM orders
            WHERE order_reference = ?
            LIMIT 1
        ');
        $stmt->execute([$reference]);
        $order = $stmt->fetch();

        if (!$order) {
            Response::error('Order not found.', 404);
        }

        $order['subtotal'] = (float)$order['subtotal'];
        $order['delivery_fee'] = (float)$order['delivery_fee'];
        $order['total_amount'] = (float)$order['total_amount'];

        $itemStmt = $db->prepare('
            SELECT id, product_id, product_name, product_price, quantity, subtotal, product_image
            FROM order_items
            WHERE order_id = ?
        ');
        $itemStmt->execute([$order['id']]);
        $items = $itemStmt->fetchAll();

        foreach ($items as &$it) {
            $it['product_price'] = (float)$it['product_price'];
            $it['subtotal'] = (float)$it['subtotal'];
            $it['quantity'] = (int)$it['quantity'];
        }

        $order['items'] = $items;
        unset($order['id']); // Do not expose internal auto-increment ID to public

        Response::json($order);
    }

    // Admin: List orders with filters, search, and pagination
    public static function adminList(): void {
        $db = Database::getConnection();

        $status = $_GET['status'] ?? null;
        $search = trim($_GET['q'] ?? '');
        $page = max(1, (int)($_GET['page'] ?? 1));
        $limit = max(1, min(100, (int)($_GET['limit'] ?? 20)));
        $offset = ($page - 1) * $limit;

        $where = ['1=1'];
        $params = [];

        if ($status !== null && $status !== '' && $status !== 'all') {
            $where[] = 'status = ?';
            $params[] = $status;
        }

        if ($search !== '') {
            $where[] = '(order_reference LIKE ? OR customer_name LIKE ? OR customer_phone LIKE ?)';
            $params[] = "%{$search}%";
            $params[] = "%{$search}%";
            $params[] = "%{$search}%";
        }

        $whereSql = implode(' AND ', $where);

        $countStmt = $db->prepare("SELECT COUNT(*) FROM orders WHERE {$whereSql}");
        $countStmt->execute($params);
        $total = (int)$countStmt->fetchColumn();

        $sql = "
            SELECT o.*, (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) as items_count
            FROM orders o
            WHERE {$whereSql}
            ORDER BY o.id DESC
            LIMIT {$limit} OFFSET {$offset}
        ";
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        $orders = $stmt->fetchAll();

        foreach ($orders as &$ord) {
            $ord['id'] = (int)$ord['id'];
            $ord['subtotal'] = (float)$ord['subtotal'];
            $ord['delivery_fee'] = (float)$ord['delivery_fee'];
            $ord['total_amount'] = (float)$ord['total_amount'];
            $ord['items_count'] = (int)$ord['items_count'];
        }

        Response::paginated($orders, $total, $page, $limit);
    }

    // Admin: Get single order with all item snapshots
    public static function adminGet(int $id): void {
        $db = Database::getConnection();

        $stmt = $db->prepare('SELECT * FROM orders WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        $order = $stmt->fetch();

        if (!$order) {
            Response::error('Order not found.', 404);
        }

        $order['id'] = (int)$order['id'];
        $order['subtotal'] = (float)$order['subtotal'];
        $order['delivery_fee'] = (float)$order['delivery_fee'];
        $order['total_amount'] = (float)$order['total_amount'];

        $itemStmt = $db->prepare('SELECT * FROM order_items WHERE order_id = ?');
        $itemStmt->execute([$id]);
        $items = $itemStmt->fetchAll();

        foreach ($items as &$it) {
            $it['id'] = (int)$it['id'];
            $it['product_price'] = (float)$it['product_price'];
            $it['subtotal'] = (float)$it['subtotal'];
            $it['quantity'] = (int)$it['quantity'];
        }

        $order['items'] = $items;
        Response::json($order);
    }

    // Admin: Update order status & admin notes
    public static function updateStatus(int $id): void {
        $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;

        $allowedStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
        $status = $input['status'] ?? null;

        if ($status && !in_array($status, $allowedStatuses, true)) {
            Response::error('Invalid order status.', 422);
        }

        $adminNotes = isset($input['admin_notes']) ? trim($input['admin_notes']) : null;

        $db = Database::getConnection();
        $stmt = $db->prepare('SELECT * FROM orders WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        $existing = $stmt->fetch();

        if (!$existing) {
            Response::error('Order not found.', 404);
        }

        $newStatus = $status ?? $existing['status'];
        $newNotes = $adminNotes !== null ? $adminNotes : $existing['admin_notes'];

        $updateStmt = $db->prepare('UPDATE orders SET status = ?, admin_notes = ? WHERE id = ?');
        $updateStmt->execute([$newStatus, $newNotes, $id]);

        self::adminGet($id);
    }

    // Admin: Delete order
    public static function delete(int $id): void {
        $db = Database::getConnection();
        $stmt = $db->prepare('SELECT id FROM orders WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        if (!$stmt->fetch()) {
            Response::error('Order not found.', 404);
        }

        $db->prepare('DELETE FROM orders WHERE id = ?')->execute([$id]);
        Response::json(null, 200, 'Order deleted successfully.');
    }
}
