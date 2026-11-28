<?php
declare(strict_types=1);

// Enable error logging in development
error_reporting(E_ALL);
ini_set('display_errors', '0');

require_once __DIR__ . '/config/cors.php';
require_once __DIR__ . '/helpers/Response.php';

// Handle CORS
handleCors();

// Serve static uploaded files if using PHP built-in web server
$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?? '/';
if (preg_match('#^/uploads/(.+)$#', $uri, $m)) {
    $filePath = __DIR__ . '/uploads/' . basename($m[1]);
    if (file_exists($filePath) && is_file($filePath)) {
        $mime = mime_content_type($filePath) ?: 'application/octet-stream';
        header("Content-Type: {$mime}");
        header('Content-Length: ' . filesize($filePath));
        header('Cache-Control: public, max-age=86400');
        readfile($filePath);
        exit;
    } else {
        http_response_code(404);
        echo 'File not found';
        exit;
    }
}

// Require controllers and middleware
require_once __DIR__ . '/middleware/auth.php';
require_once __DIR__ . '/controllers/ProductController.php';
require_once __DIR__ . '/controllers/CategoryController.php';
require_once __DIR__ . '/controllers/OrderController.php';
require_once __DIR__ . '/controllers/AdminController.php';
require_once __DIR__ . '/controllers/SettingsController.php';
require_once __DIR__ . '/controllers/UploadController.php';

$method = $_SERVER['REQUEST_METHOD'];

// Normalize path: strip trailing slash and ensure leading /
$path = rtrim($uri, '/');
if ($path === '') {
    $path = '/';
}

// Strip leading subfolder if hosted in a subfolder (e.g., /backend/api/ -> /api/)
if (str_starts_with($path, '/backend/')) {
    $path = substr($path, 8);
}

// Router Dispatcher
try {
    // -------------------------------------------------------------
    // Health / Root Check
    // -------------------------------------------------------------
    if ($path === '/' || $path === '/api') {
        Response::json([
            'status' => 'online',
            'api_version' => '1.0.0',
            'timestamp' => date('c')
        ], 200, 'E-Commerce REST API is operating normally.');
    }

    // -------------------------------------------------------------
    // Public Endpoints
    // -------------------------------------------------------------

    // Products
    if ($method === 'GET' && $path === '/api/products') {
        ProductController::list();
    }

    if ($method === 'GET' && preg_match('#^/api/products/([0-9]+)/related$#', $path, $matches)) {
        ProductController::related((int)$matches[1]);
    }

    if ($method === 'GET' && preg_match('#^/api/products/([^/]+)$#', $path, $matches)) {
        ProductController::get($matches[1]);
    }

    // Categories
    if ($method === 'GET' && $path === '/api/categories') {
        CategoryController::list();
    }

    // Orders
    if ($method === 'POST' && $path === '/api/orders') {
        OrderController::create();
    }

    if ($method === 'GET' && preg_match('#^/api/orders/([^/]+)$#', $path, $matches)) {
        OrderController::getByReference($matches[1]);
    }

    // Settings
    if ($method === 'GET' && $path === '/api/settings') {
        SettingsController::get();
    }

    // -------------------------------------------------------------
    // Admin Authentication (Public Login)
    // -------------------------------------------------------------
    if ($method === 'POST' && $path === '/api/admin/login') {
        AdminController::login();
    }

    // -------------------------------------------------------------
    // Admin Protected Routes (Requires Bearer Token)
    // -------------------------------------------------------------
    if (str_starts_with($path, '/api/admin/')) {
        $admin = AuthMiddleware::authenticate();

        // Admin Account & Dashboard
        if ($method === 'GET' && $path === '/api/admin/me') {
            AdminController::me($admin);
        }

        if ($method === 'POST' && $path === '/api/admin/change-password') {
            AdminController::changePassword($admin);
        }

        if ($method === 'GET' && $path === '/api/admin/dashboard') {
            AdminController::dashboard();
        }

        // Admin Image Upload
        if ($method === 'POST' && $path === '/api/admin/upload') {
            UploadController::upload();
        }

        // Admin Settings
        if ($method === 'GET' && $path === '/api/admin/settings') {
            SettingsController::get();
        }
        if ($method === 'POST' && $path === '/api/admin/settings') {
            SettingsController::update();
        }

        // Admin Products CRUD
        if ($method === 'GET' && $path === '/api/admin/products') {
            ProductController::adminList();
        }

        if ($method === 'POST' && $path === '/api/admin/products') {
            ProductController::create();
        }

        if ($method === 'GET' && preg_match('#^/api/admin/products/([0-9]+)$#', $path, $matches)) {
            ProductController::adminGet((int)$matches[1]);
        }

        if (($method === 'PUT' || $method === 'POST') && preg_match('#^/api/admin/products/([0-9]+)$#', $path, $matches)) {
            ProductController::update((int)$matches[1]);
        }

        if ($method === 'POST' && preg_match('#^/api/admin/products/([0-9]+)/toggle/([a-zA-Z_]+)$#', $path, $matches)) {
            ProductController::toggle((int)$matches[1], $matches[2]);
        }

        if ($method === 'DELETE' && preg_match('#^/api/admin/products/([0-9]+)$#', $path, $matches)) {
            ProductController::delete((int)$matches[1]);
        }

        // Admin Categories CRUD
        if ($method === 'GET' && $path === '/api/admin/categories') {
            CategoryController::adminList();
        }

        if ($method === 'POST' && $path === '/api/admin/categories') {
            CategoryController::create();
        }

        if (($method === 'PUT' || $method === 'POST') && preg_match('#^/api/admin/categories/([0-9]+)$#', $path, $matches)) {
            CategoryController::update((int)$matches[1]);
        }

        if ($method === 'DELETE' && preg_match('#^/api/admin/categories/([0-9]+)$#', $path, $matches)) {
            CategoryController::delete((int)$matches[1]);
        }

        // Admin Orders
        if ($method === 'GET' && $path === '/api/admin/orders') {
            OrderController::adminList();
        }

        if ($method === 'GET' && preg_match('#^/api/admin/orders/([0-9]+)$#', $path, $matches)) {
            OrderController::adminGet((int)$matches[1]);
        }

        if (($method === 'PATCH' || $method === 'POST') && preg_match('#^/api/admin/orders/([0-9]+)/status$#', $path, $matches)) {
            OrderController::updateStatus((int)$matches[1]);
        }

        if ($method === 'DELETE' && preg_match('#^/api/admin/orders/([0-9]+)$#', $path, $matches)) {
            OrderController::delete((int)$matches[1]);
        }
    }

    // Unmatched Route
    Response::error("Endpoint not found: [{$method}] {$path}", 404);

} catch (Throwable $e) {
    Response::error('Internal Server Error: ' . $e->getMessage(), 500);
}
