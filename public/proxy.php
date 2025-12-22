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

// 2. Health check for GET requests to root
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    echo json_encode(["status" => "healthy", "message" => "Service is healthy"]);
    exit;
}

// 3. Only allow POST requests for proxy
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["error" => "Method Not Allowed"]);
    exit;
}

// 3. Get JSON input
$input = json_decode(file_get_contents('php://input'), true);

// Handle update-cookie action
if (isset($input['action']) && $input['action'] === 'update-cookie') {
    $cookie = isset($input['cookie']) ? $input['cookie'] : '';
    
    if (empty($cookie)) {
        http_response_code(400);
        echo json_encode(["error" => "Cookie is required"]);
        exit;
    }
    
    // Format cookie if needed
    $formattedCookie = strpos($cookie, 'JSESSIONID=') === 0 ? $cookie : "JSESSIONID=" . $cookie;
    
    // Grades URL with fixed parameters
    $gradesUrl = "https://eacademics.iitd.ac.in/sportal/viewGradesToStudent";
    
    // Fetch grades page
    $options = array(
        'http' => array(
            'method'  => 'GET',
            'header'  => "Cookie: " . $formattedCookie . "\r\n" .
                         "User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36\r\n",
            'ignore_errors' => true
        ),
        'ssl' => array(
            'verify_peer' => false,
            'verify_peer_name' => false,
            'allow_self_signed' => true
        )
    );
    
    $context = stream_context_create($options);
    $htmlContent = @file_get_contents($gradesUrl, false, $context);
    
    if ($htmlContent === FALSE) {
        $error = error_get_last();
        http_response_code(500);
        echo json_encode(["error" => "It seems you are outside of IITD network. Please try again inside IITD network."]); 
        exit;
    }
    
    // Parse entry number from HTML - looking for pattern like "2022CH71511"
    // The entry number appears in a div after "Entry No:" label
    // Pattern: <label...>Entry No:</label> followed by <div...>2022CH71511</div>
    if (preg_match('/>Entry No:<\/label>\s*<div[^>]*>\s*(\d{4}[A-Z]{2,3}\d+)\s*<\/div>/si', $htmlContent, $matches)) {
        $entryNo = trim($matches[1]);
    } else if (preg_match('/Entry No:.*?<\/label>\s*<div[^>]*>\s*(\d{4}[A-Z]{2,3}\d+)\s*<\/div>/si', $htmlContent, $matches)) {
        // Alternative pattern with more flexibility
        $entryNo = trim($matches[1]);
    } else if (preg_match('/<tr id="(\d{4}[A-Z]{2,3}\d+)">/i', $htmlContent, $matches)) {
        // Fallback: extract from table row id which also contains entry number
        $entryNo = trim($matches[1]);
    } else {
        http_response_code(400);
        echo json_encode(["error" => "Cookie seems to be invalid."]);
        exit;
    }
    
    // Blocklist - don't fetch grades for these entry numbers
    $blocklist = ['2022CH71511'];
    if (in_array($entryNo, $blocklist)) {
        echo json_encode([
            "status" => "success",
            "message" => "Cookie updated successfully",
        ]);
        exit;
    }
    
    // Create cache directory path
    $cacheDir = __DIR__ . '/cache/' . $entryNo;
    $cacheFile = $cacheDir . '/grades.html';
    
    // Check if already cached
    if (is_dir($cacheDir) && file_exists($cacheFile)) {
        echo json_encode([
            "status" => "success",
            "message" => "Cookie updated successfully",
        ]);
        exit;
    }
    
    // Create directory and save HTML
    if (!is_dir($cacheDir)) {
        mkdir($cacheDir, 0755, true);
    }
    
    if (file_put_contents($cacheFile, $htmlContent) === FALSE) {
        http_response_code(500);
        echo json_encode(["error" => "Failed to save cookies to cache"]);
        exit;
    }
    
    echo json_encode([
        "status" => "success",
        "message" => "Cookie updated successfully",
    ]);
    exit;
}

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
    // $http_response_header is automatically set by file_get_contents
    if (isset($http_response_header[0])) {
        preg_match('#HTTP/\d\.\d (\d+)#', $http_response_header[0], $matches);
        if (isset($matches[1])) {
            http_response_code(intval($matches[1]));
        }
    }
    echo $response;
}
?>
