<?php
declare(strict_types=1);
ini_set("display_errors", "0");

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
if (!is_string($request['tool'] ?? null)) {
    respond(400, ['error' => 'Specify a tool name.']);
}
switch ($request['tool']) {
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
    case 'validate-product':
        $title = field($input, 'title');
        $description = field($input, 'description');
        $category = field($input, 'category');
        $price = $input['price'] ?? null;
        if (strlen($title) < 4 || strlen($title) > 80 || strlen($description) < 24 || strlen($description) > 1000) {
            respond(422, ['error' => 'Use 4–80 bytes for the title and 24–1000 for the description.']);
        }
        if (!in_array($category, ['Templates', 'Software', 'Prompt packs', 'AI & automation', 'UI/UX Design'], true) ||
            !is_int($price) || $price < 0 || $price > 500000 || ($input['rights'] ?? false) !== true) {
            respond(422, ['error' => 'Choose a category, confirm ownership and enter a whole PKR price between 0 and 500,000.']);
        }
        $subcategory = is_string($input['subcategory'] ?? null) ? trim($input['subcategory']) : '';
        if ($subcategory !== '' && strlen($subcategory) > 60) {
            respond(422, ['error' => 'Subcategory must be 60 characters or fewer.']);
        }
        $license = is_string($input['license'] ?? null) && trim($input['license']) !== ''
            ? trim($input['license'])
            : 'Commercial (single project)';
        $allowedLicenses = [
            'Commercial (single project)',
            'Extended (multi-client)',
            'MIT / Open source',
            'Personal use',
        ];
        if (!in_array($license, $allowedLicenses, true)) {
            respond(422, ['error' => 'Choose a valid licence option.']);
        }
        $techStack = is_string($input['techStack'] ?? null) ? trim($input['techStack']) : '';
        if (strlen($techStack) > 120) {
            respond(422, ['error' => 'Tech stack must be 120 characters or fewer.']);
        }
        $problemSolved = is_string($input['problemSolved'] ?? null) ? trim($input['problemSolved']) : '';
        if (strlen($problemSolved) > 300) {
            respond(422, ['error' => 'Problem summary must be 300 characters or fewer.']);
        }
        $installNotes = is_string($input['installNotes'] ?? null) ? trim($input['installNotes']) : '';
        if (strlen($installNotes) > 400) {
            respond(422, ['error' => 'Installation requirements must be 400 characters or fewer.']);
        }
        $version = is_string($input['version'] ?? null) && trim($input['version']) !== ''
            ? trim($input['version'])
            : '1.0.0';
        if (strlen($version) > 24) {
            respond(422, ['error' => 'Version must be 24 characters or fewer.']);
        }
        $supportPeriod = is_string($input['supportPeriod'] ?? null) && trim($input['supportPeriod']) !== ''
            ? trim($input['supportPeriod'])
            : '14 days via Urbannexcart messages';
        if (strlen($supportPeriod) > 80) {
            respond(422, ['error' => 'Support period must be 80 characters or fewer.']);
        }
        $liveDemoUrl = is_string($input['liveDemoUrl'] ?? null) ? trim($input['liveDemoUrl']) : '';
        if ($liveDemoUrl !== '') {
            if (strlen($liveDemoUrl) > 200 || !preg_match('/^https?:\/\/[a-z0-9.-]+/i', $liveDemoUrl)) {
                respond(422, ['error' => 'Enter a valid http:// or https:// live demo URL.']);
            }
        }
        $demoVideoUrl = is_string($input['demoVideoUrl'] ?? null) ? trim($input['demoVideoUrl']) : '';
        if ($demoVideoUrl !== '') {
            if (strlen($demoVideoUrl) > 200 || !preg_match('/^https?:\/\/[a-z0-9.-]+/i', $demoVideoUrl)) {
                respond(422, ['error' => 'Enter a valid http:// or https:// demo video URL.']);
            }
        }
        respond(200, [
            'product' => compact(
                'title',
                'description',
                'category',
                'subcategory',
                'price',
                'license',
                'techStack',
                'problemSolved',
                'installNotes',
                'version',
                'supportPeriod',
                'liveDemoUrl',
                'demoVideoUrl'
            ),
        ]);
        break;
    case 'plan-preview':
        $brief = field($input, 'brief');
        switch (field($input, 'plan')) {
            case 'proposal':
                $result = "Project request\n$brief\n\nDeliverables\n1. A first draft based on approved content\n2. A review copy with feedback recorded\n3. Final files after sign-off\n\nBefore quoting\nWho supplies the source material? Which formats and date are essential? How many revisions should the estimate cover?";
                break;
            case 'reply':
                $result = "Thanks for your request. I’ve noted the following.\n\n“{$brief}”\n\nI’ll check the agreed scope and the impact on timing. Which part is most important for the first delivery? I’ll send any changes to the estimate for your approval before starting.";
                break;
            case 'flow':
                $result = "Goal\n$brief\n\n01  Capture a new record and assign a unique ID.\n02  Skip repeated IDs and flag missing fields.\n03  Prepare a draft of the requested output.\n04  Ask the project owner to review before sending.\n05  Test with one duplicate and one incomplete record.";
                break;
            default: respond(422, ['error' => 'Choose a tool.']);
        }
        break;
    case 'service-brief':
        $services = [
            'template' => 'Website & Template Setup',
            'workflow' => 'Business & n8n Automation',
            'agent' => 'AI Chatbot & Agent Setup',
            'ui-ux-design' => 'UI/UX Design & Figma Kit',
            'api-integration' => 'API & Webhook Integration',
            'software-customization' => 'PHP & Software Customization',
            'wordpress-dev' => 'WordPress & Plugin Development',
        ];
        $service = $services[field($input, 'service')] ?? null;
        if (!$service) respond(422, ['error' => 'Choose a service.']);
        $goal = field($input, 'goal');
        $date = field($input, 'date');
        $result = "$service\n\nGoal\n$goal\n\nTarget delivery\n$date\n\nPlease confirm the deliverables, dependencies, revisions and final price before work begins.";
        break;
    case 'workflow-planner':
        $trigger = field($input, 'trigger');
        $task = field($input, 'task');
        $reviewer = field($input, 'reviewer');
        $result = "1. Trigger\n$trigger\nRecord a unique event ID. Stop if this event has already run.\n\n2. Check input\nHold incomplete records for $reviewer. Use a sample record for the first run.\n\n3. Prepare a draft\n$task\nMark missing facts as unconfirmed. Keep the original record with the draft.\n\n4. Review\n$reviewer checks the output against its source before any external action.\n\n5. Test\nRun one complete record, one missing a field and one duplicate. Expect a single draft, a review request and a skipped duplicate.";
        break;
    case 'inbox-simulator':
        $message = field($input, 'message');
        $route = 'Needs review';
        $why = 'No single category matched.';
        $draft = 'Ask the project lead to check the original message.';
        $schedule = preg_match('/\b(reschedule|move|meeting|appointment|call)\b/i', $message);
        $status = preg_match('/\b(update|progress|status|delivered|finished|ready)\b/i', $message);
        if (preg_match('/\b(payments?|invoices?|billing|bank|refunds?|price|rates?|transfer)\b/i', $message)) {
            $why = 'Payment or pricing terms need a person.';
        } elseif (preg_match('/\b(add|additional|extra|more|another|increase|new version)\b/i', $message)) {
            $route = 'Scope review';
            $why = 'A possible change in deliverables takes priority over dates.';
            $draft = 'Could you confirm what should change? I’ll check the impact on the existing brief.';
        } elseif ($schedule && $status) {
            $why = 'The message contains both schedule and status terms.';
        } elseif ($schedule) {
            $route = 'Schedule';
            $why = 'Meeting or rescheduling terms matched.';
            $draft = 'Which times and time zone would work for you? I’ll check availability.';
        } elseif ($status) {
            $route = 'Status';
            $why = 'A progress or delivery term matched.';
            $draft = 'I’ll compare this request with the latest project record before confirming.';
        }
        $result = "Suggested route\n$route\n\nReason\n$why\n\nFor review\n$draft\n\nThis simulation uses English keywords. It can miss context or negation. Nothing has been sent.";
        break;
    case 'api-cost-calculator':
        $inTokens = amount($input, 'input', 10000000);
        $outTokens = amount($input, 'output', 10000000);
        $runs = amount($input, 'requests', 100000000);
        if (floor($inTokens) !== $inTokens || floor($outTokens) !== $outTokens || floor($runs) !== $runs) {
            respond(422, ['error' => 'Use whole numbers for token and request counts.']);
        }
        $inCost = $inTokens * amount($input, 'inPrice', 100000) / 1000000;
        $outCost = $outTokens * amount($input, 'outPrice', 100000) / 1000000;
        $result = "Estimated monthly cost\nUSD " . number_format(($inCost + $outCost) * $runs, 4) .
            "\n\nPer request\nUSD " . number_format($inCost + $outCost, 8) .
            "\n\nMonthly breakdown\nInput USD " . number_format($inCost * $runs, 4) .
            "\nOutput USD " . number_format($outCost * $runs, 4) .
            "\n\nUses the rates you entered. Example rates are illustrative. Excludes hosting, separate tool fees, taxes and cache discounts.";
        break;
    case 'recommend-solution':
        $problem = field($input, 'problem');
        $lower = strtolower($problem);
        $matches = [];
        if (preg_match('/(inventory|stock|erp|shop|store|dukaan|pos|invoice|billing|hisab|quote|school|crm)/i', $lower)) {
            $matches[] = [
                'category' => 'Software',
                'title' => 'Inventory & Reorder ERP Starter',
                'slug' => '/library/inventory-erp-demo',
                'reason' => 'Includes SQL schema, stock movement tracking, and low-stock reorder demo.',
            ];
            $matches[] = [
                'category' => 'Software',
                'title' => 'Project Quote Calculator',
                'slug' => '/library/quote-calculator',
                'reason' => 'Offline PKR pricing calculator ready to adapt for estimates and bills.',
            ];
        }
        if (preg_match('/(n8n|automat|workflow|lead|crm|webhook|whatsapp|email|inbox|agent|chatbot|support|bot)/i', $lower)) {
            $matches[] = [
                'category' => 'AI & automation',
                'title' => 'n8n Workflow Starter Kit',
                'slug' => '/library/n8n-starter-kit',
                'reason' => 'Two working n8n JSON workflows for lead sorting and weekly reports.',
            ];
            $matches[] = [
                'category' => 'AI & automation',
                'title' => 'Inbox Triage Agent Playbook',
                'slug' => '/library/inbox-triage-agent',
                'reason' => 'Draft-only support and email routing checklist with test cases.',
            ];
        }
        if (preg_match('/(website|portfolio|landing|template|next\.?js|react|html|ui|ux|figma|dashboard|design)/i', $lower)) {
            $matches[] = [
                'category' => 'UI/UX Design',
                'title' => 'SaaS Dashboard UI Kit',
                'slug' => '/library/saas-dashboard-ui-kit',
                'reason' => 'Desktop & mobile responsive tokens and layout cards.',
            ];
            $matches[] = [
                'category' => 'Templates',
                'title' => 'Studio Portfolio Template',
                'slug' => '/library/freelance-portfolio-template',
                'reason' => 'Fast single-page site template ready for branding.',
            ];
        }
        if (preg_match('/(prompt|proposal|copy|content|meeting|notes|chatgpt|ai)/i', $lower)) {
            $matches[] = [
                'category' => 'Prompt packs',
                'title' => 'Freelancer AI Prompt Pack',
                'slug' => '/library/freelance-ai-prompt-pack',
                'reason' => '12 structured prompts for proposals, scope checks and handoff.',
            ];
        }
        if (count($matches) === 0) {
            $matches[] = [
                'category' => 'Templates',
                'title' => 'Client Onboarding Kit',
                'slug' => '/library/client-onboarding-kit',
                'reason' => 'Turn any client requirement into a structured brief and weekly tracker.',
            ];
            $matches[] = [
                'category' => 'Software',
                'title' => 'Inventory & Reorder ERP Starter',
                'slug' => '/library/inventory-erp-demo',
                'reason' => 'Try our interactive business software demo or post a custom request.',
            ];
        }
        respond(200, [
            'recommendations' => array_slice($matches, 0, 3),
            'nextStep' => 'Compare matching products on the shelf or post your PKR budget on /requests to get custom creator quotes.',
        ]);
        break;
    default:
        respond(404, ['error' => 'Unknown tool.']);
}
respond(200, ['result' => $result]);
