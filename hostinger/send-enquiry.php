<?php
/**
 * HomeSpinePhysio — Hardened Hostinger PHP Enquiry Mailer
 * - Kept outside public/ so it is NEVER exposed on static hosts like Netlify
 * - Strict allowlists for town & service (blocks Subject header injection)
 * - Strips all ASCII control chars; Reply-To uses bare validated email only
 * - Enforces field length limits, same-origin check, honeypot & IP rate limiting
 */
header('Content-Type: application/json; charset=UTF-8');
header('X-Content-Type-Options: nosniff');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'message' => 'Method not allowed.']);
    exit;
}

// Same-origin check (when Origin or Referer header is provided)
$serverHost = strtolower(preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? ''));
$origin = $_SERVER['HTTP_ORIGIN'] ?? $_SERVER['HTTP_REFERER'] ?? '';
if ($origin !== '' && $serverHost !== '') {
    $originHost = strtolower(parse_url($origin, PHP_URL_HOST) ?: '');
    if ($originHost !== '' && $originHost !== $serverHost) {
        http_response_code(403);
        echo json_encode(['ok' => false, 'message' => 'Invalid request origin.']);
        exit;
    }
}

// Honeypot spam trap
if (!empty($_POST['bot-field'])) {
    echo json_encode(['ok' => true, 'message' => 'Thank you for your enquiry.']);
    exit;
}

// Simple file-based IP rate limit: max 5 requests per 15 minutes
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$rateFile = rtrim(sys_get_temp_dir(), DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . 'hsp_rl_' . hash('sha256', $ip) . '.json';
$now = time();
$window = 900;
$maxRequests = 5;
$timestamps = [];
if (is_file($rateFile)) {
    $raw = @file_get_contents($rateFile);
    $decoded = is_string($raw) ? json_decode($raw, true) : null;
    if (is_array($decoded)) {
        $timestamps = array_values(array_filter($decoded, fn($ts) => is_int($ts) && ($now - $ts) < $window));
    }
}
if (count($timestamps) >= $maxRequests) {
    http_response_code(429);
    echo json_encode(['ok' => false, 'message' => 'Too many enquiries sent recently. Please wait a few minutes or telephone 07846 232699.']);
    exit;
}
$timestamps[] = $now;
@file_put_contents($rateFile, json_encode($timestamps), LOCK_EX);

function clean_line(string $val, int $maxLen): string {
    $val = preg_replace('/[\x00-\x1F\x7F]+/u', ' ', strip_tags($val));
    $val = trim(preg_replace('/\s+/', ' ', (string) $val));
    return mb_substr($val, 0, $maxLen, 'UTF-8');
}

function clean_body(string $val, int $maxLen): string {
    $val = str_replace(["\r\n", "\r"], "\n", strip_tags($val));
    $val = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]+/u', '', $val);
    return mb_substr(trim((string) $val), 0, $maxLen, 'UTF-8');
}

$allowedTowns = [
    'Preston (PR1–PR5)',
    'Lancaster (LA1–LA2)',
    'Chorley (PR6–PR7)',
    'Blackpool (FY1–FY5)',
    'Morecambe (LA3–LA4)',
    'Kendal (LA8–LA9)',
    'Kirkham (PR4)',
    'Other Lancashire / South Cumbria',
];

$allowedServices = [
    'Initial Home Assessment (£125 · 60 min)',
    'Follow-Up Home Treatment (£110 · 30 min)',
    'Spinal Pain from Repetitive Strain (Workplace / Sports)',
    'MRI Scan Review / Clinical Opinion',
    'Medico-Legal Spinal Report',
    'National Home Review (Complex Physio-Legal)',
    'Case Conference',
];

$name     = clean_line((string) ($_POST['name'] ?? ''), 120);
$phone    = clean_line((string) ($_POST['phone'] ?? ''), 40);
$rawEmail = trim((string) ($_POST['email'] ?? ''));
$email    = filter_var($rawEmail, FILTER_VALIDATE_EMAIL);
$postcode = strtoupper(clean_line((string) ($_POST['postcode'] ?? ''), 16));
$rawTown  = clean_line((string) ($_POST['town'] ?? ''), 64);
$rawSvc   = clean_line((string) ($_POST['service'] ?? ''), 80);
$notes    = clean_body((string) ($_POST['notes'] ?? ''), 2000);

$town    = in_array($rawTown, $allowedTowns, true) ? $rawTown : 'Lancashire / South Cumbria';
$service = in_array($rawSvc, $allowedServices, true) ? $rawSvc : 'General Enquiry';

if ($name === '' || $phone === '' || $email === false || strlen($email) > 160) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'message' => 'Please provide your name, telephone number, and a valid email address.']);
    exit;
}

// Bare validated email only (no CR/LF or RFC 5322 display name injection)
$safeEmail = preg_replace('/[\x00-\x1F\x7F<>",;:\\\\]/', '', $email);

$to      = 'hello@homespinephysio.com';
$subject = "HomeSpinePhysio Enquiry - {$service} ({$town})";
$body    = "New administrative enquiry received via www.spinephysioathome.co.uk\n"
         . "--------------------------------------------------\n"
         . "Name:      {$name}\n"
         . "Telephone: {$phone}\n"
         . "Email:     {$safeEmail}\n"
         . "Area:      {$town}\n"
         . "Postcode:  {$postcode}\n"
         . "Service:   {$service}\n"
         . "--------------------------------------------------\n"
         . "Notes:\n{$notes}\n";

$headers = [
    'From: HomeSpinePhysio Website <no-reply@homespinephysio.com>',
    "Reply-To: <{$safeEmail}>",
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
];

$sent = @mail($to, $subject, $body, implode("\r\n", $headers));

if ($sent) {
    echo json_encode(['ok' => true, 'message' => 'Your enquiry has been sent successfully.']);
} else {
    http_response_code(500);
    echo json_encode(['ok' => false, 'message' => 'Unable to send automatically. Please telephone 07846 232699 or email hello@homespinephysio.com directly.']);
}
