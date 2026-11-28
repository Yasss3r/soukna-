<?php
declare(strict_types=1);

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\SMTP;
use PHPMailer\PHPMailer\Exception;

if (file_exists(__DIR__ . '/../vendor/autoload.php')) {
    require_once __DIR__ . '/../vendor/autoload.php';
}

require_once __DIR__ . '/../config/database.php';

class Mailer {
    /**
     * Send notification email to the store owner when a new order is placed.
     */
    public static function sendNewOrderNotification(array $order, array $items): bool {
        if (!class_exists('PHPMailer\PHPMailer\PHPMailer')) {
            error_log('[Mailer] PHPMailer class not found. Please install composer dependencies.');
            return false;
        }

        try {
            $mail = new PHPMailer(true);

            // Determine mail transport driver: 'smtp', 'mail', or 'sendmail'
            $driver = strtolower(self::getEnv('MAIL_DRIVER') ?: self::getEnv('MAIL_MAILER') ?: 'smtp');

            if ($driver === 'smtp') {
                $mail->isSMTP();
                $mail->Host       = self::getEnv('MAIL_HOST') ?: self::getEnv('SMTP_HOST') ?: 'localhost';
                $mail->Port       = (int)(self::getEnv('MAIL_PORT') ?: self::getEnv('SMTP_PORT') ?: 587);
                
                $username = self::getEnv('MAIL_USERNAME') ?: self::getEnv('SMTP_USER') ?: '';
                $password = self::getEnv('MAIL_PASSWORD') ?: self::getEnv('SMTP_PASS') ?: '';

                if (!empty($username)) {
                    $mail->SMTPAuth   = true;
                    $mail->Username   = $username;
                    $mail->Password   = $password;
                } else {
                    $mail->SMTPAuth   = false;
                }

                $encryption = strtolower(self::getEnv('MAIL_ENCRYPTION') ?: self::getEnv('SMTP_ENCRYPTION') ?: '');
                if ($encryption === 'ssl' || $mail->Port === 465) {
                    $mail->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS;
                } elseif ($encryption === 'tls' || $mail->Port === 587) {
                    $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
                } else {
                    $mail->SMTPSecure = '';
                    $mail->SMTPAutoTLS = false;
                }

                $mail->Timeout = 10;
            } elseif ($driver === 'sendmail') {
                $mail->isSendmail();
            } else {
                $mail->isMail();
            }

            // Sender and Recipient
            $fromAddress = self::getEnv('MAIL_FROM_ADDRESS') 
                ?: self::getSetting('store_email') 
                ?: 'notifications@soukna.tn';
            $fromName = self::getEnv('MAIL_FROM_NAME') 
                ?: self::getSetting('store_name') 
                ?: 'Soukna Store';

            $adminEmail = self::getEnv('ADMIN_EMAIL')
                ?: self::getEnv('NOTIFICATION_EMAIL')
                ?: self::getEnv('MAIL_TO_ADDRESS')
                ?: self::getSetting('store_email')
                ?: 'admin@store.local';

            $mail->setFrom($fromAddress, $fromName);
            $mail->addAddress($adminEmail, 'Store Admin');

            // If customer email exists and is valid, set reply-to to customer
            if (!empty($order['customer_email']) && filter_var($order['customer_email'], FILTER_VALIDATE_EMAIL)) {
                $mail->addReplyTo($order['customer_email'], $order['customer_name'] ?? 'Customer');
            }

            $mail->CharSet = 'UTF-8';
            $mail->isHTML(true);

            $orderRef = htmlspecialchars($order['order_reference'] ?? 'N/A', ENT_QUOTES, 'UTF-8');
            $currency = self::getSetting('currency') ?: 'TND';

            $mail->Subject = "🛒 New Order Received [{$orderRef}] - {$order['customer_name']}";
            $mail->Body    = self::buildHtmlEmail($order, $items, $currency);
            $mail->AltBody = self::buildPlainTextEmail($order, $items, $currency);

            $sent = $mail->send();
            if ($sent) {
                error_log("[Mailer] Successfully sent order notification email for {$orderRef} to {$adminEmail}");
            }
            return $sent;
        } catch (Exception $e) {
            error_log("[Mailer Error] Could not send email for order {$order['order_reference']}: {$e->getMessage()}");
            return false;
        } catch (\Throwable $t) {
            error_log("[Mailer Fatal Error] Unexpected error while sending email: {$t->getMessage()}");
            return false;
        }
    }

    private static bool $envLoaded = false;

    /**
     * Get environment variable or return empty string
     */
    private static function getEnv(string $key): string {
        if (!self::$envLoaded) {
            Database::loadEnv();
            self::$envLoaded = true;
        }
        $val = getenv($key);
        if ($val !== false && $val !== '') {
            return (string)$val;
        }
        if (isset($_ENV[$key]) && $_ENV[$key] !== '') {
            return (string)$_ENV[$key];
        }
        return '';
    }

    /**
     * Lookup a setting value from the settings table
     */
    private static function getSetting(string $key): string {
        try {
            $db = Database::getConnection();
            $stmt = $db->prepare('SELECT `value` FROM settings WHERE `key` = ? LIMIT 1');
            $stmt->execute([$key]);
            $val = $stmt->fetchColumn();
            return $val !== false && $val !== null ? (string)$val : '';
        } catch (\Throwable $e) {
            return '';
        }
    }

    /**
     * Build rich HTML email body for order notification
     */
    private static function buildHtmlEmail(array $order, array $items, string $currency): string {
        $orderRef = htmlspecialchars($order['order_reference'] ?? '', ENT_QUOTES, 'UTF-8');
        $customerName = htmlspecialchars($order['customer_name'] ?? 'N/A', ENT_QUOTES, 'UTF-8');
        $customerPhone = htmlspecialchars($order['customer_phone'] ?? 'N/A', ENT_QUOTES, 'UTF-8');
        $customerEmail = !empty($order['customer_email']) ? htmlspecialchars($order['customer_email'], ENT_QUOTES, 'UTF-8') : 'Not provided';
        $city = htmlspecialchars($order['city'] ?? 'N/A', ENT_QUOTES, 'UTF-8');
        $address = !empty($order['delivery_address']) ? htmlspecialchars($order['delivery_address'], ENT_QUOTES, 'UTF-8') : '<em>(Not provided - Call customer to confirm)</em>';
        $deliveryMethod = ($order['delivery_method'] ?? 'home_delivery') === 'store_pickup' ? 'Store Pickup (استلام من المحل)' : 'Home Delivery (توصيل للمنزل)';
        $notes = !empty($order['notes']) ? nl2br(htmlspecialchars($order['notes'], ENT_QUOTES, 'UTF-8')) : 'None';
        $subtotal = number_format((float)($order['subtotal'] ?? 0), 2);
        $deliveryFee = number_format((float)($order['delivery_fee'] ?? 0), 2);
        $totalAmount = number_format((float)($order['total_amount'] ?? 0), 2);
        $date = date('Y-m-d H:i:s');

        $rowsHtml = '';
        foreach ($items as $item) {
            $itemName = htmlspecialchars($item['name'] ?? 'Product', ENT_QUOTES, 'UTF-8');
            $qty = (int)($item['quantity'] ?? 1);
            $price = number_format((float)($item['price'] ?? 0), 2);
            $rowTotal = number_format((float)($item['subtotal'] ?? ($item['price'] * $qty)), 2);

            $rowsHtml .= "
                <tr style='border-bottom: 1px solid #e5e7eb;'>
                    <td style='padding: 12px 10px; font-size: 14px; color: #111827;'><strong>{$itemName}</strong></td>
                    <td style='padding: 12px 10px; font-size: 14px; text-align: center; color: #374151;'>{$qty}</td>
                    <td style='padding: 12px 10px; font-size: 14px; text-align: right; color: #374151;'>{$price} {$currency}</td>
                    <td style='padding: 12px 10px; font-size: 14px; text-align: right; font-weight: bold; color: #111827;'>{$rowTotal} {$currency}</td>
                </tr>";
        }

        return "
<!DOCTYPE html>
<html lang='en'>
<head>
  <meta charset='utf-8'>
  <title>New Order Notification</title>
</head>
<body style='margin:0; padding:20px; background-color:#f4f4f5; font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif;'>
  <table role='presentation' width='100%' cellpadding='0' cellspacing='0' style='max-width: 650px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.06);'>
    <!-- Header -->
    <tr>
      <td style='background: #111827; padding: 28px 32px; color: #ffffff;'>
        <table width='100%' cellpadding='0' cellspacing='0'>
          <tr>
            <td>
              <h1 style='margin:0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px; color: #e7fd00;'>⚡ New Order Received</h1>
              <p style='margin: 6px 0 0; font-size: 13px; color: #9ca3af;'>A customer has submitted a new Cash on Delivery order.</p>
            </td>
            <td align='right' style='vertical-align: top;'>
              <span style='background: #374151; color: #f9fafb; font-size: 12px; font-weight: 700; padding: 6px 12px; border-radius: 9999px;'>{$orderRef}</span>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Body Content -->
    <tr>
      <td style='padding: 28px 32px;'>

        <!-- Customer Summary Card -->
        <table width='100%' cellpadding='0' cellspacing='0' style='background: #fafafa; border: 1px solid #e5e7eb; border-radius: 12px; margin-bottom: 24px; padding: 18px 20px;'>
          <tr>
            <td colspan='2' style='padding-bottom: 12px; border-bottom: 1px solid #e5e7eb;'>
              <strong style='font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px; color: #111827;'>Customer & Contact Details</strong>
            </td>
          </tr>
          <tr>
            <td style='padding-top: 12px; width: 40%; font-size: 13px; color: #6b7280;'>Customer Name:</td>
            <td style='padding-top: 12px; font-size: 14px; font-weight: 700; color: #111827;'>{$customerName}</td>
          </tr>
          <tr>
            <td style='padding-top: 8px; font-size: 13px; color: #6b7280;'>Phone Number:</td>
            <td style='padding-top: 8px; font-size: 15px; font-weight: 800; color: #0284c7;'>
              <a href='tel:{$customerPhone}' style='color: #0284c7; text-decoration: none;'>📞 {$customerPhone}</a>
            </td>
          </tr>
          <tr>
            <td style='padding-top: 8px; font-size: 13px; color: #6b7280;'>Governorate / City:</td>
            <td style='padding-top: 8px; font-size: 14px; font-weight: 700; color: #111827;'>📍 {$city}</td>
          </tr>
          <tr>
            <td style='padding-top: 8px; font-size: 13px; color: #6b7280;'>Delivery Address:</td>
            <td style='padding-top: 8px; font-size: 13px; color: #374151;'>{$address}</td>
          </tr>
          <tr>
            <td style='padding-top: 8px; font-size: 13px; color: #6b7280;'>Email:</td>
            <td style='padding-top: 8px; font-size: 13px; color: #374151;'>{$customerEmail}</td>
          </tr>
          <tr>
            <td style='padding-top: 8px; font-size: 13px; color: #6b7280;'>Delivery Method:</td>
            <td style='padding-top: 8px; font-size: 13px; color: #111827;'>{$deliveryMethod}</td>
          </tr>
          <tr>
            <td style='padding-top: 8px; font-size: 13px; color: #6b7280;'>Customer Notes:</td>
            <td style='padding-top: 8px; font-size: 13px; color: #374151;'>{$notes}</td>
          </tr>
        </table>

        <!-- Order Items -->
        <h3 style='font-size: 15px; font-weight: 700; color: #111827; margin: 0 0 12px;'>Ordered Items</h3>
        <table width='100%' cellpadding='0' cellspacing='0' style='border-collapse: collapse; margin-bottom: 24px;'>
          <thead>
            <tr style='background: #f3f4f6; text-align: left;'>
              <th style='padding: 10px; font-size: 12px; font-weight: 700; color: #4b5563; text-transform: uppercase;'>Product</th>
              <th style='padding: 10px; font-size: 12px; font-weight: 700; color: #4b5563; text-align: center; text-transform: uppercase;'>Qty</th>
              <th style='padding: 10px; font-size: 12px; font-weight: 700; color: #4b5563; text-align: right; text-transform: uppercase;'>Unit Price</th>
              <th style='padding: 10px; font-size: 12px; font-weight: 700; color: #4b5563; text-align: right; text-transform: uppercase;'>Total</th>
            </tr>
          </thead>
          <tbody>
            {$rowsHtml}
          </tbody>
        </table>

        <!-- Totals Card -->
        <table width='100%' cellpadding='0' cellspacing='0' style='border-top: 2px solid #111827; padding-top: 14px;'>
          <tr>
            <td style='font-size: 14px; color: #4b5563; padding: 4px 0;'>Subtotal:</td>
            <td align='right' style='font-size: 14px; font-weight: 600; color: #111827;'>{$subtotal} {$currency}</td>
          </tr>
          <tr>
            <td style='font-size: 14px; color: #4b5563; padding: 4px 0;'>Delivery Fee:</td>
            <td align='right' style='font-size: 14px; font-weight: 600; color: #111827;'>{$deliveryFee} {$currency}</td>
          </tr>
          <tr>
            <td style='font-size: 16px; font-weight: 800; color: #111827; padding: 10px 0 4px;'>Total Amount Due:</td>
            <td align='right' style='font-size: 18px; font-weight: 900; color: #111827; padding: 10px 0 4px;'>{$totalAmount} {$currency}</td>
          </tr>
        </table>

        <!-- Action Note -->
        <div style='margin-top: 28px; padding: 14px 18px; background: #fefce8; border-left: 4px solid #eab308; border-radius: 8px;'>
          <p style='margin: 0; font-size: 13px; color: #713f12; line-height: 1.5;'>
            ⚡ <strong>Next Step:</strong> Contact the customer at <strong><a href='tel:{$customerPhone}' style='color: #854d0e;'>{$customerPhone}</a></strong> to confirm their order and finalize shipping arrangements.
          </p>
        </div>

      </td>
    </tr>

    <!-- Footer -->
    <tr>
      <td style='background: #f9fafb; border-top: 1px solid #e5e7eb; padding: 18px 32px; font-size: 12px; color: #6b7280; text-align: center;'>
        Order placed on {$date} • Soukna Store System
      </td>
    </tr>
  </table>
</body>
</html>";
    }

    /**
     * Build plain-text fallback email
     */
    private static function buildPlainTextEmail(array $order, array $items, string $currency): string {
        $orderRef = $order['order_reference'] ?? 'N/A';
        $customerName = $order['customer_name'] ?? 'N/A';
        $customerPhone = $order['customer_phone'] ?? 'N/A';
        $city = $order['city'] ?? 'N/A';
        $address = !empty($order['delivery_address']) ? $order['delivery_address'] : 'Not provided';
        $deliveryMethod = $order['delivery_method'] ?? 'home_delivery';
        $totalAmount = number_format((float)($order['total_amount'] ?? 0), 2);

        $text = "=== NEW ORDER RECEIVED ===\n\n";
        $text .= "Order Reference: {$orderRef}\n";
        $text .= "Customer Name: {$customerName}\n";
        $text .= "Customer Phone: {$customerPhone}\n";
        $text .= "Town/City: {$city}\n";
        $text .= "Address: {$address}\n";
        $text .= "Delivery Method: {$deliveryMethod}\n\n";
        $text .= "--- ORDER ITEMS ---\n";
        foreach ($items as $item) {
            $name = $item['name'] ?? 'Product';
            $qty = $item['quantity'] ?? 1;
            $price = number_format((float)($item['price'] ?? 0), 2);
            $text .= "- {$name} x {$qty} @ {$price} {$currency}\n";
        }
        $text .= "\nTOTAL AMOUNT: {$totalAmount} {$currency}\n\n";
        $text .= "Action: Call customer at {$customerPhone} to confirm the order.\n";

        return $text;
    }
}
