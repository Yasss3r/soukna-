<?php
declare(strict_types=1);

require_once __DIR__ . '/../helpers/Response.php';

class UploadController {
    private const ALLOWED_MIME = [
        'image/jpeg' => 'jpg',
        'image/png'  => 'png',
        'image/webp' => 'webp',
        'image/gif'  => 'gif'
    ];
    private const MAX_SIZE = 10 * 1024 * 1024; // 10 MB per image

    public static function upload(): void {
        $filesToProcess = [];

        // Check for multiple files in 'images' key
        if (isset($_FILES['images']) && is_array($_FILES['images']['name'])) {
            $count = count($_FILES['images']['name']);
            for ($i = 0; $i < $count; $i++) {
                if ($_FILES['images']['error'][$i] === UPLOAD_ERR_OK) {
                    $filesToProcess[] = [
                        'name' => $_FILES['images']['name'][$i],
                        'tmp_name' => $_FILES['images']['tmp_name'][$i],
                        'size' => $_FILES['images']['size'][$i],
                        'error' => $_FILES['images']['error'][$i],
                    ];
                }
            }
        } elseif (isset($_FILES['images']) && is_string($_FILES['images']['name']) && $_FILES['images']['error'] === UPLOAD_ERR_OK) {
            $filesToProcess[] = $_FILES['images'];
        }

        // Check for multiple or single file in 'image' key
        if (isset($_FILES['image']) && is_array($_FILES['image']['name'])) {
            $count = count($_FILES['image']['name']);
            for ($i = 0; $i < $count; $i++) {
                if ($_FILES['image']['error'][$i] === UPLOAD_ERR_OK) {
                    $filesToProcess[] = [
                        'name' => $_FILES['image']['name'][$i],
                        'tmp_name' => $_FILES['image']['tmp_name'][$i],
                        'size' => $_FILES['image']['size'][$i],
                        'error' => $_FILES['image']['error'][$i],
                    ];
                }
            }
        } elseif (isset($_FILES['image']) && is_string($_FILES['image']['name']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
            $filesToProcess[] = $_FILES['image'];
        }

        if (empty($filesToProcess)) {
            $err = $_FILES['image']['error'] ?? $_FILES['images']['error'] ?? 'no_file';
            Response::error("No valid file uploaded or upload error (code: {$err}).", 400);
        }

        $uploadDir = __DIR__ . '/../uploads';
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0755, true);
        }

        // Construct public base URL
        $baseUrl = getenv('BASE_URL');
        if (!$baseUrl) {
            $protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https://' : 'http://';
            $host = $_SERVER['HTTP_HOST'] ?? 'localhost:8000';
            $baseUrl = $protocol . $host;
        }

        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $uploaded = [];
        $errors = [];

        foreach ($filesToProcess as $file) {
            if ($file['size'] > self::MAX_SIZE) {
                $errors[] = "{$file['name']} exceeds maximum allowed size of 10MB.";
                continue;
            }

            $mime = $finfo->file($file['tmp_name']);
            if (!array_key_exists($mime, self::ALLOWED_MIME)) {
                $errors[] = "{$file['name']} has invalid type. Allowed formats: JPG, PNG, WEBP, GIF.";
                continue;
            }

            $extension = self::ALLOWED_MIME[$mime];
            $randomName = 'upload_' . bin2hex(random_bytes(10)) . '.' . $extension;
            $targetPath = $uploadDir . '/' . $randomName;

            if (!move_uploaded_file($file['tmp_name'], $targetPath)) {
                $errors[] = "Failed to save {$file['name']} to disk.";
                continue;
            }

            $fileUrl = rtrim($baseUrl, '/') . '/uploads/' . $randomName;
            $uploaded[] = [
                'url' => $fileUrl,
                'filename' => $randomName,
                'original_name' => $file['name'],
                'size' => $file['size'],
                'mime' => $mime
            ];
        }

        if (empty($uploaded)) {
            Response::error('Failed to upload files: ' . implode(' ', $errors), 422);
        }

        Response::json([
            'url' => $uploaded[0]['url'],
            'filename' => $uploaded[0]['filename'],
            'size' => $uploaded[0]['size'],
            'mime' => $uploaded[0]['mime'],
            'urls' => array_column($uploaded, 'url'),
            'images' => $uploaded,
            'warnings' => !empty($errors) ? $errors : null
        ], 201, count($uploaded) . ' image(s) uploaded successfully.');
    }
}
