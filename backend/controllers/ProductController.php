<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/Response.php';
require_once __DIR__ . '/../helpers/Validator.php';

class ProductController {
    // Public: List products with filtering, search, sorting, pagination
    public static function list(): void {
        $db = Database::getConnection();

        $page = max(1, (int)($_GET['page'] ?? 1));
        $limit = max(1, min(100, (int)($_GET['limit'] ?? 12)));
        $offset = ($page - 1) * $limit;

        $category = $_GET['category'] ?? null;
        $search = trim($_GET['q'] ?? '');
        $sort = $_GET['sort'] ?? 'newest';
        $featured = isset($_GET['featured']) ? (int)$_GET['featured'] : null;

        $where = ['p.is_active = 1'];
        $params = [];

        if ($category !== null && $category !== '' && $category !== 'all') {
            if (is_numeric($category)) {
                $where[] = 'p.category_id = ?';
                $params[] = (int)$category;
            } else {
                $where[] = 'c.slug = ?';
                $params[] = $category;
            }
        }

        if ($search !== '') {
            $where[] = '(p.name LIKE ? OR p.description LIKE ?)';
            $params[] = "%{$search}%";
            $params[] = "%{$search}%";
        }

        if ($featured !== null) {
            $where[] = 'p.is_featured = ?';
            $params[] = $featured;
        }

        $whereSql = implode(' AND ', $where);

        // Sorting
        $orderBy = match ($sort) {
            'price_asc' => 'p.price ASC',
            'price_desc' => 'p.price DESC',
            'featured' => 'p.is_featured DESC, p.created_at DESC',
            default => 'p.created_at DESC'
        };

        // Total count
        $countSql = "
            SELECT COUNT(*) as total
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id
            WHERE {$whereSql}
        ";
        $countStmt = $db->prepare($countSql);
        $countStmt->execute($params);
        $total = (int)$countStmt->fetchColumn();

        // Items query
        $sql = "
            SELECT p.*, c.name as category_name, c.slug as category_slug
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id
            WHERE {$whereSql}
            ORDER BY {$orderBy}
            LIMIT {$limit} OFFSET {$offset}
        ";
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        $products = $stmt->fetchAll();

        // Convert numeric strings to floats/ints for clean JSON
        foreach ($products as &$p) {
            $p['id'] = (int)$p['id'];
            $p['price'] = (float)$p['price'];
            $p['old_price'] = $p['old_price'] !== null ? (float)$p['old_price'] : null;
            $p['stock_quantity'] = (int)$p['stock_quantity'];
            $p['is_featured'] = (bool)$p['is_featured'];
            $p['is_active'] = (bool)$p['is_active'];
        }

        Response::paginated($products, $total, $page, $limit);
    }

    // Public: Single product detail with gallery
    public static function get(string $identifier): void {
        $db = Database::getConnection();

        $where = is_numeric($identifier) ? 'p.id = ?' : 'p.slug = ?';
        $sql = "
            SELECT p.*, c.name as category_name, c.slug as category_slug
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id
            WHERE {$where} AND p.is_active = 1
            LIMIT 1
        ";
        $stmt = $db->prepare($sql);
        $stmt->execute([$identifier]);
        $product = $stmt->fetch();

        if (!$product) {
            Response::error('Product not found.', 404);
        }

        $product['id'] = (int)$product['id'];
        $product['price'] = (float)$product['price'];
        $product['old_price'] = $product['old_price'] !== null ? (float)$product['old_price'] : null;
        $product['stock_quantity'] = (int)$product['stock_quantity'];
        $product['is_featured'] = (bool)$product['is_featured'];
        $product['is_active'] = (bool)$product['is_active'];

        // Fetch gallery and marketing images
        $imgStmt = $db->prepare('SELECT id, image_url, sort_order, COALESCE(image_type, "gallery") as image_type FROM product_images WHERE product_id = ? ORDER BY sort_order ASC, id ASC');
        $imgStmt->execute([$product['id']]);
        $allImages = $imgStmt->fetchAll();

        foreach ($allImages as &$im) {
            $im['id'] = (int)$im['id'];
            $im['sort_order'] = (int)$im['sort_order'];
            $im['image_type'] = $im['image_type'] ?: 'gallery';
        }

        $galleryImages = array_values(array_filter($allImages, fn($i) => ($i['image_type'] ?? 'gallery') === 'gallery'));
        $marketingImages = array_values(array_filter($allImages, fn($i) => ($i['image_type'] ?? 'gallery') === 'marketing'));

        // Ensure main_image is represented in gallery if needed
        if (empty($galleryImages) && !empty($product['main_image'])) {
            $galleryImages = [
                ['id' => 0, 'image_url' => $product['main_image'], 'sort_order' => 0, 'image_type' => 'gallery']
            ];
        }

        $product['images'] = !empty($allImages) ? $allImages : $galleryImages;
        $product['gallery_images'] = $galleryImages;
        $product['marketing_images'] = $marketingImages;

        Response::json($product);
    }

    // Public: Related products
    public static function related(int $id): void {
        $db = Database::getConnection();

        $stmt = $db->prepare('SELECT category_id FROM products WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        $catId = $stmt->fetchColumn();

        if (!$catId) {
            Response::json([]);
        }

        $sql = "
            SELECT p.*, c.name as category_name, c.slug as category_slug
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id
            WHERE p.category_id = ? AND p.id != ? AND p.is_active = 1
            ORDER BY p.is_featured DESC, p.created_at DESC
            LIMIT 4
        ";
        $stmt = $db->prepare($sql);
        $stmt->execute([$catId, $id]);
        $related = $stmt->fetchAll();

        foreach ($related as &$p) {
            $p['id'] = (int)$p['id'];
            $p['price'] = (float)$p['price'];
            $p['old_price'] = $p['old_price'] !== null ? (float)$p['old_price'] : null;
            $p['stock_quantity'] = (int)$p['stock_quantity'];
            $p['is_featured'] = (bool)$p['is_featured'];
            $p['is_active'] = (bool)$p['is_active'];
        }

        Response::json($related);
    }

    // Admin: List all products
    public static function adminList(): void {
        $db = Database::getConnection();

        $search = trim($_GET['q'] ?? '');
        $categoryId = $_GET['category_id'] ?? null;
        $page = max(1, (int)($_GET['page'] ?? 1));
        $limit = max(1, min(200, (int)($_GET['limit'] ?? 50)));
        $offset = ($page - 1) * $limit;

        $where = ['1=1'];
        $params = [];

        if ($search !== '') {
            $where[] = '(p.name LIKE ? OR p.description LIKE ?)';
            $params[] = "%{$search}%";
            $params[] = "%{$search}%";
        }

        if ($categoryId !== null && $categoryId !== '' && $categoryId !== 'all') {
            $where[] = 'p.category_id = ?';
            $params[] = (int)$categoryId;
        }

        $whereSql = implode(' AND ', $where);

        $countStmt = $db->prepare("SELECT COUNT(*) FROM products p WHERE {$whereSql}");
        $countStmt->execute($params);
        $total = (int)$countStmt->fetchColumn();

        $sql = "
            SELECT p.*, c.name as category_name
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id
            WHERE {$whereSql}
            ORDER BY p.id DESC
            LIMIT {$limit} OFFSET {$offset}
        ";
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        $products = $stmt->fetchAll();

        foreach ($products as &$p) {
            $p['id'] = (int)$p['id'];
            $p['price'] = (float)$p['price'];
            $p['old_price'] = $p['old_price'] !== null ? (float)$p['old_price'] : null;
            $p['stock_quantity'] = (int)$p['stock_quantity'];
            $p['is_featured'] = (bool)$p['is_featured'];
            $p['is_active'] = (bool)$p['is_active'];
        }

        Response::paginated($products, $total, $page, $limit);
    }

    // Admin: Get single product for editing (with images)
    public static function adminGet(int $id): void {
        $db = Database::getConnection();
        $stmt = $db->prepare('SELECT * FROM products WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        $product = $stmt->fetch();

        if (!$product) {
            Response::error('Product not found.', 404);
        }

        $imgStmt = $db->prepare('SELECT id, image_url, sort_order, COALESCE(image_type, "gallery") as image_type FROM product_images WHERE product_id = ? ORDER BY sort_order ASC, id ASC');
        $imgStmt->execute([$id]);
        $allImages = $imgStmt->fetchAll();

        foreach ($allImages as &$im) {
            $im['id'] = (int)$im['id'];
            $im['sort_order'] = (int)$im['sort_order'];
            $im['image_type'] = $im['image_type'] ?: 'gallery';
        }

        $product['images'] = $allImages;
        $product['gallery_images'] = array_values(array_filter($allImages, fn($i) => ($i['image_type'] ?? 'gallery') === 'gallery'));
        $product['marketing_images'] = array_values(array_filter($allImages, fn($i) => ($i['image_type'] ?? 'gallery') === 'marketing'));

        Response::json($product);
    }

    // Admin: Create product
    public static function create(): void {
        $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;

        $v = Validator::make($input)
            ->required('name', 'Product title')
            ->required('price', 'Product price')
            ->numeric('price', 'Product price')
            ->min('price', 0);

        if ($v->fails()) {
            Response::error($v->getFirstError(), 422, $v->getErrors());
        }

        $name = trim($input['name']);
        $slug = !empty($input['slug']) ? self::slugify($input['slug']) : self::slugify($name);
        $description = trim($input['description'] ?? '');
        $price = (float)$input['price'];
        $oldPrice = !empty($input['old_price']) ? (float)$input['old_price'] : null;
        $categoryId = !empty($input['category_id']) ? (int)$input['category_id'] : null;
        $stockQuantity = isset($input['stock_quantity']) ? max(0, (int)$input['stock_quantity']) : 0;
        $isFeatured = isset($input['is_featured']) ? (int)(bool)$input['is_featured'] : 0;
        $isActive = isset($input['is_active']) ? (int)(bool)$input['is_active'] : 1;
        $mainImage = trim($input['main_image'] ?? '');
        $images = is_array($input['images'] ?? null) ? $input['images'] : [];
        $marketingImages = is_array($input['marketing_images'] ?? null) ? $input['marketing_images'] : null;

        if (empty($mainImage) && !empty($images)) {
            $first = $images[0];
            $mainImage = is_string($first) ? $first : ($first['image_url'] ?? '');
        }

        $db = Database::getConnection();

        // Check slug collision
        $stmt = $db->prepare('SELECT id FROM products WHERE slug = ? LIMIT 1');
        $stmt->execute([$slug]);
        if ($stmt->fetch()) {
            $slug .= '-' . time();
        }

        $stmt = $db->prepare('
            INSERT INTO products (
                category_id, name, slug, description, price, old_price,
                stock_quantity, is_featured, is_active, main_image
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ');
        $stmt->execute([
            $categoryId, $name, $slug, $description, $price, $oldPrice,
            $stockQuantity, $isFeatured, $isActive, $mainImage
        ]);

        $productId = (int)$db->lastInsertId();

        // Save gallery and marketing images
        self::saveProductImages($db, $productId, $images, $marketingImages);

        self::adminGet($productId);
    }

    // Admin: Update product
    public static function update(int $id): void {
        $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;

        $v = Validator::make($input)
            ->required('name', 'Product title')
            ->required('price', 'Product price')
            ->numeric('price', 'Product price')
            ->min('price', 0);

        if ($v->fails()) {
            Response::error($v->getFirstError(), 422, $v->getErrors());
        }

        $db = Database::getConnection();
        $stmt = $db->prepare('SELECT id FROM products WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        if (!$stmt->fetch()) {
            Response::error('Product not found.', 404);
        }

        $name = trim($input['name']);
        $slug = !empty($input['slug']) ? self::slugify($input['slug']) : self::slugify($name);
        $description = trim($input['description'] ?? '');
        $price = (float)$input['price'];
        $oldPrice = !empty($input['old_price']) ? (float)$input['old_price'] : null;
        $categoryId = !empty($input['category_id']) ? (int)$input['category_id'] : null;
        $stockQuantity = isset($input['stock_quantity']) ? max(0, (int)$input['stock_quantity']) : 0;
        $isFeatured = isset($input['is_featured']) ? (int)(bool)$input['is_featured'] : 0;
        $isActive = isset($input['is_active']) ? (int)(bool)$input['is_active'] : 1;
        $mainImage = trim($input['main_image'] ?? '');
        $images = is_array($input['images'] ?? null) ? $input['images'] : null;
        $marketingImages = is_array($input['marketing_images'] ?? null) ? $input['marketing_images'] : null;

        if (empty($mainImage) && !empty($images)) {
            $first = $images[0];
            $mainImage = is_string($first) ? $first : ($first['image_url'] ?? '');
        }

        // Check slug collision
        $stmt = $db->prepare('SELECT id FROM products WHERE slug = ? AND id != ? LIMIT 1');
        $stmt->execute([$slug, $id]);
        if ($stmt->fetch()) {
            $slug .= '-' . time();
        }

        $stmt = $db->prepare('
            UPDATE products SET
                category_id = ?, name = ?, slug = ?, description = ?, price = ?, old_price = ?,
                stock_quantity = ?, is_featured = ?, is_active = ?, main_image = ?
            WHERE id = ?
        ');
        $stmt->execute([
            $categoryId, $name, $slug, $description, $price, $oldPrice,
            $stockQuantity, $isFeatured, $isActive, $mainImage, $id
        ]);

        // If images or marketing_images provided, update product_images
        if ($images !== null || $marketingImages !== null) {
            // If one is null, preserve existing of that type
            if ($images === null) {
                $curStmt = $db->prepare('SELECT image_url, sort_order, image_type FROM product_images WHERE product_id = ? AND (image_type = "gallery" OR image_type IS NULL) ORDER BY sort_order ASC');
                $curStmt->execute([$id]);
                $images = $curStmt->fetchAll();
            }
            if ($marketingImages === null) {
                $curMktStmt = $db->prepare('SELECT image_url, sort_order, image_type FROM product_images WHERE product_id = ? AND image_type = "marketing" ORDER BY sort_order ASC');
                $curMktStmt->execute([$id]);
                $marketingImages = $curMktStmt->fetchAll();
            }
            self::saveProductImages($db, $id, $images, $marketingImages);
        }

        self::adminGet($id);
    }

    // Admin: Quick status toggle (active or featured)
    public static function toggle(int $id, string $field): void {
        if (!in_array($field, ['is_active', 'is_featured'], true)) {
            Response::error('Invalid toggle field.', 400);
        }

        $db = Database::getConnection();
        $stmt = $db->prepare("UPDATE products SET {$field} = CASE WHEN {$field} = 1 THEN 0 ELSE 1 END WHERE id = ?");
        $stmt->execute([$id]);

        $stmt = $db->prepare('SELECT id, name, is_active, is_featured FROM products WHERE id = ?');
        $stmt->execute([$id]);
        Response::json($stmt->fetch(), 200, 'Product status updated.');
    }

    // Admin: Delete product
    public static function delete(int $id): void {
        $db = Database::getConnection();
        $stmt = $db->prepare('SELECT id FROM products WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        if (!$stmt->fetch()) {
            Response::error('Product not found.', 404);
        }

        $stmt = $db->prepare('DELETE FROM products WHERE id = ?');
        $stmt->execute([$id]);

        Response::json(null, 200, 'Product deleted successfully.');
    }

    private static function saveProductImages(PDO $db, int $productId, ?array $images, ?array $marketingImages = null): void {
        $toInsert = [];

        if (is_array($images)) {
            foreach ($images as $idx => $img) {
                $url = is_string($img) ? trim($img) : trim($img['image_url'] ?? '');
                if ($url === '') continue;
                $type = is_array($img) && !empty($img['image_type']) ? $img['image_type'] : 'gallery';
                $sort = is_array($img) && isset($img['sort_order']) ? (int)$img['sort_order'] : $idx;
                $toInsert[] = ['url' => $url, 'type' => $type, 'sort' => $sort];
            }
        }

        if (is_array($marketingImages)) {
            foreach ($marketingImages as $idx => $img) {
                $url = is_string($img) ? trim($img) : trim($img['image_url'] ?? '');
                if ($url === '') continue;
                $sort = is_array($img) && isset($img['sort_order']) ? (int)$img['sort_order'] : $idx;
                $toInsert[] = ['url' => $url, 'type' => 'marketing', 'sort' => $sort];
            }
        }

        // Wipe old images for this product and reinsert
        $db->prepare('DELETE FROM product_images WHERE product_id = ?')->execute([$productId]);

        if (!empty($toInsert)) {
            $stmt = $db->prepare('INSERT INTO product_images (product_id, image_url, image_type, sort_order) VALUES (?, ?, ?, ?)');
            foreach ($toInsert as $item) {
                $stmt->execute([$productId, $item['url'], $item['type'], $item['sort']]);
            }
        }
    }

    private static function slugify(string $text): string {
        $text = preg_replace('~[^\pL\d]+~u', '-', $text);
        $text = iconv('utf-8', 'us-ascii//TRANSLIT', $text) ?: $text;
        $text = preg_replace('~[^-\w]+~', '', $text);
        $text = trim($text, '-');
        $text = preg_replace('~-+~', '-', $text);
        return strtolower($text) ?: 'product-' . rand(1000, 9999);
    }
}
