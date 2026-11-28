<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/Response.php';
require_once __DIR__ . '/../helpers/Validator.php';

class CategoryController {
    // Public: List active categories with product counts
    public static function list(): void {
        $db = Database::getConnection();
        $sql = "
            SELECT c.*, COUNT(p.id) as products_count
            FROM categories c
            LEFT JOIN products p ON p.category_id = c.id AND p.is_active = 1
            WHERE c.is_active = 1
            GROUP BY c.id
            ORDER BY c.name ASC
        ";
        $stmt = $db->query($sql);
        $categories = $stmt->fetchAll();

        Response::json($categories);
    }

    // Admin: List all categories (active & inactive)
    public static function adminList(): void {
        $db = Database::getConnection();
        $sql = "
            SELECT c.*, COUNT(p.id) as products_count
            FROM categories c
            LEFT JOIN products p ON p.category_id = c.id
            GROUP BY c.id
            ORDER BY c.id DESC
        ";
        $stmt = $db->query($sql);
        $categories = $stmt->fetchAll();

        Response::json($categories);
    }

    // Admin: Create category
    public static function create(): void {
        $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;

        $v = Validator::make($input)->required('name', 'Category name');
        if ($v->fails()) {
            Response::error($v->getFirstError(), 422, $v->getErrors());
        }

        $name = trim($input['name']);
        $slug = !empty($input['slug']) ? self::slugify($input['slug']) : self::slugify($name);
        $description = trim($input['description'] ?? '');
        $imageUrl = trim($input['image_url'] ?? '');
        $isActive = isset($input['is_active']) ? (int)(bool)$input['is_active'] : 1;

        $db = Database::getConnection();

        // Check unique slug
        $stmt = $db->prepare('SELECT id FROM categories WHERE slug = ? LIMIT 1');
        $stmt->execute([$slug]);
        if ($stmt->fetch()) {
            $slug .= '-' . time();
        }

        $stmt = $db->prepare('
            INSERT INTO categories (name, slug, description, image_url, is_active)
            VALUES (?, ?, ?, ?, ?)
        ');
        $stmt->execute([$name, $slug, $description, $imageUrl, $isActive]);
        $newId = (int)$db->lastInsertId();

        $stmt = $db->prepare('SELECT * FROM categories WHERE id = ? LIMIT 1');
        $stmt->execute([$newId]);
        $created = $stmt->fetch();

        Response::json($created, 201, 'Category created successfully.');
    }

    // Admin: Update category
    public static function update(int $id): void {
        $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;

        $v = Validator::make($input)->required('name', 'Category name');
        if ($v->fails()) {
            Response::error($v->getFirstError(), 422, $v->getErrors());
        }

        $name = trim($input['name']);
        $slug = !empty($input['slug']) ? self::slugify($input['slug']) : self::slugify($name);
        $description = trim($input['description'] ?? '');
        $imageUrl = trim($input['image_url'] ?? '');
        $isActive = isset($input['is_active']) ? (int)(bool)$input['is_active'] : 1;

        $db = Database::getConnection();

        // Check if category exists
        $stmt = $db->prepare('SELECT id FROM categories WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        if (!$stmt->fetch()) {
            Response::error('Category not found.', 404);
        }

        // Check slug collision
        $stmt = $db->prepare('SELECT id FROM categories WHERE slug = ? AND id != ? LIMIT 1');
        $stmt->execute([$slug, $id]);
        if ($stmt->fetch()) {
            $slug .= '-' . time();
        }

        $stmt = $db->prepare('
            UPDATE categories
            SET name = ?, slug = ?, description = ?, image_url = ?, is_active = ?
            WHERE id = ?
        ');
        $stmt->execute([$name, $slug, $description, $imageUrl, $isActive, $id]);

        $stmt = $db->prepare('SELECT * FROM categories WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        $updated = $stmt->fetch();

        Response::json($updated, 200, 'Category updated successfully.');
    }

    // Admin: Delete category
    public static function delete(int $id): void {
        $db = Database::getConnection();
        $stmt = $db->prepare('SELECT id FROM categories WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        if (!$stmt->fetch()) {
            Response::error('Category not found.', 404);
        }

        $stmt = $db->prepare('DELETE FROM categories WHERE id = ?');
        $stmt->execute([$id]);

        Response::json(null, 200, 'Category deleted successfully.');
    }

    private static function slugify(string $text): string {
        $text = preg_replace('~[^\pL\d]+~u', '-', $text);
        $text = iconv('utf-8', 'us-ascii//TRANSLIT', $text) ?: $text;
        $text = preg_replace('~[^-\w]+~', '', $text);
        $text = trim($text, '-');
        $text = preg_replace('~-+~', '-', $text);
        return strtolower($text) ?: 'category-' . rand(100, 999);
    }
}
