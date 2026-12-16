<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function respond(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function field(array $input, string $key): string
{
    $value = $input[$key] ?? null;
    if (!is_string($value) || trim($value) === '' || strlen($value) > 4000) {
        respond(422, ['error' => 'Please complete each field with a short description.']);
    }
    return trim($value);
}

function amount(array $input, string $key, int $maximum): float
{
    $value = $input[$key] ?? null;
    if (!is_numeric($value) || !is_finite((float)$value) || (float)$value < 0 || (float)$value > $maximum) {
        respond(422, ['error' => "Enter a number between 0 and $maximum for $key."]);
    }
    return (float)$value;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, ['error' => 'Submit a tool form with POST.']);
}
if (strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0])) !== 'application/json') {
    respond(415, ['error' => 'Send the tool form as JSON.']);
}
$body = file_get_contents('php://input', false, null, 0, 16001);
if ($body === false || strlen($body) > 16000) {
    respond(413, ['error' => 'Shorten the inputs and try again.']);
}
$request = json_decode($body, true);
if (!is_array($request) || !is_array($request['fields'] ?? null)) {
    respond(400, ['error' => 'The tool needs a JSON object with fields.']);
}
$input = $request['fields'];
switch ($request['tool'] ?? null) {
    case 'prompt-builder':
        $task = field($input, 'task');
        $audience = field($input, 'audience');
        $format = field($input, 'format');
        $result = "Task\n$task\n\nAudience\n$audience\n\nSource material\n[Paste a redacted example or your working notes here.]\n\nOutput format\n$format\n\nReview rules\nUse only the supplied facts. Mark missing dates, owners, and decisions as unconfirmed. End with the one question that would most improve the result.";
        break;
    case 'agent-brief':
        $task = field($input, 'task');
        $inputs = field($input, 'inputs');
        $reviewer = field($input, 'reviewer');
        $result = "Assignment\n$task\n\nAllowed source material\n$inputs\n\nOutput\nReturn a proposed action, a draft, one supporting source phrase, and any missing information.\n\nApproval\nReviewer: $reviewer\nKeep the result in draft. Escalate ambiguous instructions, changes to scope, and payment requests.\n\nAcceptance test\nTry one routine request, one mixed request, and one empty input. A reviewer should be able to trace every proposed action to an allowed source.";
        break;
    case 'savings-calculator':
        $before = amount($input, 'before', 10080);
        $after = amount($input, 'after', 10080);
        $runs = amount($input, 'runs', 10000);
        $upkeep = amount($input, 'upkeep', 10080);
        $setup = amount($input, 'setup', 100000);
        $net = ($before - $after) * $runs - $upkeep;
        $payback = $net > 0 ? number_format($setup / $net, 2) . ' weeks' : 'No payback at these inputs';
        $result = "Net weekly time saved\n" . number_format($net, 2) . " minutes\n\nBreak-even time\n$payback\n\nCalculation\n($before − $after) × $runs − $upkeep = " . number_format($net, 2) . " minutes per week.\nOne-time setup: $setup minutes.";
        break;
    default:
        respond(404, ['error' => 'Unknown tool.']);
}
respond(200, ['result' => $result]);
