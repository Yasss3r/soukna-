<?php
declare(strict_types=1);

class Response {
    public static function json(mixed $data, int $statusCode = 200, string $message = 'Success'): void {
        header('Content-Type: application/json; charset=UTF-8');
        http_response_code($statusCode);

        echo json_encode([
            'success' => $statusCode >= 200 && $statusCode < 300,
            'message' => $message,
            'data' => $data
        ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        exit;
    }

    public static function error(string $message, int $statusCode = 400, array $errors = []): void {
        header('Content-Type: application/json; charset=UTF-8');
        http_response_code($statusCode);

        echo json_encode([
            'success' => false,
            'message' => $message,
            'errors' => $errors
        ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        exit;
    }

    public static function paginated(array $items, int $total, int $page, int $limit, string $message = 'Success'): void {
        header('Content-Type: application/json; charset=UTF-8');
        http_response_code(200);

        echo json_encode([
            'success' => true,
            'message' => $message,
            'data' => $items,
            'pagination' => [
                'total' => $total,
                'page' => $page,
                'limit' => $limit,
                'total_pages' => $limit > 0 ? (int)ceil($total / $limit) : 1
            ]
        ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        exit;
    }
}
