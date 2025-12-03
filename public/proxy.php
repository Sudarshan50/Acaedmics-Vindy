<?php
// proxy.php - Simple Proxy for IITD Course Viewer

// 1. Handle CORS
// Allow from any origin (or restrict to your specific domain if needed)
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Cookie");
header("Content-Type: application/json");

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// 2. Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["error" => "Method Not Allowed"]);
    exit;
}

// 3. Get JSON input
$input = json_decode(file_get_contents('php://input'), true);
$url = isset($input['url']) ? $input['url'] : '';
$cookie = isset($input['cookie']) ? $input['cookie'] : '';

if (empty($url)) {
    http_response_code(400);
    echo json_encode(["error" => "URL is required"]);
    exit;
}

// Enable Error Reporting for Debugging
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);



// 4. Use file_get_contents with stream context (since cURL is missing)
$options = array(
    'http' => array(
        'method'  => 'GET',
        'header'  => "Cookie: " . $cookie . "\r\n" .
                     "User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36\r\n",
        'ignore_errors' => true // Fetch content even on 4xx/5xx status codes
    ),
    'ssl' => array(
        'verify_peer' => false,
        'verify_peer_name' => false,
        'allow_self_signed' => true
    )
);

$context  = stream_context_create($options);
$response = @file_get_contents($url, false, $context);

// 5. Return Response
if ($response === FALSE) {
    $error = error_get_last();
    http_response_code(500);
    echo json_encode(["error" => "Proxy Error (file_get_contents): " . (isset($error['message']) ? $error['message'] : 'Unknown error')]);
} else {
    // Forward the status code from the target server
    if (isset($http_response_header[0])) {
        preg_match('#HTTP/\d\.\d (\d+)#', $http_response_header[0], $matches);
        if (isset($matches[1])) {
            http_response_code(intval($matches[1]));
        }
    }
    echo $response;
}
?>
