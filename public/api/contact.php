<?php
/*
 * NEXERA website enquiries — POST /api/contact.php (Hostinger runs PHP; Vite copies public/ to dist/).
 * Used by the homepage contact section, the homepage quick call-back strip and the /contact page
 * (src/lib/enquiry.js).
 *
 * Accepts POST with a JSON body only. Answers JSON: {"ok":true} or {"ok":false,"error":"..."} with a
 * matching status code. User input is never echoed back.
 *
 *  - Validation: the same rules and messages as the forms (src/lib/enquiry.js), so a request that
 *    skips the page is held to them too. Values are trimmed and repeated spaces collapsed first; a
 *    filled field must pass its rule (name, company, email, mobile, city, requirement, message — see
 *    valid_field below); name and interest are always required, mobile too except on the partner
 *    form, and the partner form also requires email, company and city (the OEM path: company). A
 *    failed check answers 422 {"ok":false,"error":"validation","fields":{"<field>":"<message>"}}.
 *  - Spam: the honeypot (`website`) must be empty; at least 3 s between opening the form and sending
 *    it (the client sends both times); at most 5 enquiries per IP per hour (file-based, stored outside
 *    the web root when the host allows it, otherwise in api/private/, which denies all web access).
 *  - One plain-text email with mail(), every header value stripped of CR/LF, to the address the
 *    routing below picks (NEXERA_ROUTES: distributorship enquiries from any form → Ankit; everything
 *    else → sales@).
 *  - `source` (optional): "full" (the default, a full enquiry form), "quick" (the call-back widget:
 *    name, mobile, state and interest) or "partner" (the Become a Partner form), each with its own
 *    subject and source line; or "lp" (the Google Ads landing pages under /lp/, added 2026-12-10): `lp`
 *    names the page (LP_PAGES, which also sets the interest), email and state are required as the
 *    page's forms require them (lp_rules(): /lp/form-rules.json, written by the landing-page build from
 *    its site.config.js FORM_RULES; both required if that file can't be read). City is optional on lp,
 *    and any supplied value is validated and sent. Landing enquiries have their own rate-limit
 *    counter (not shared with the site's forms), and `tracking` (UTMs, gclid, page URL) is passed on to
 *    the email and to Zoho (api/zoho-lp-fields.php maps them to webform fields). The other form types
 *    are unchanged.
 *  - `state` (required on every form): one of the 36 values in api/indian-states.json (written by the
 *    build from src/data/indianStates.json — the Zoho webform's "State (HQ)" picklist). A request
 *    without the key at all (a page loaded before State was added) is still accepted.
 *  - Zoho CRM (api/zoho.php): after the email has been sent — and only then — the enquiry is also
 *    sent to the Zoho CRM webform as a Lead, once the visitor already has their answer. Off unless
 *    switched on in the config outside the web root (config/zoho-config.example.php); while off, this
 *    endpoint behaves exactly as before. Nothing about Zoho can change what the visitor sees.
 */

// ↓ The one place the recipients are set. Each enquiry is emailed to the first route below that matches
//   it, otherwise to NEXERA_LEADS_TO. A route names:
//     sources         the forms: "full" = the /contact and home page forms, "partner" = Become a Partner,
//                     "quick" = the call-back widget;
//     interests       the "I am interested in" values (the keys of INTERESTS below; the partner form's
//                     "Distributor application" is "distributor", its "EPC / Project Partnership" "epc");
//     except_enquiry  (optional) /contact enquiry kinds it never takes, e.g. "Datasheet request".
//   Zoho CRM is not affected by the routing: every enquiry still goes there.
const NEXERA_LEADS_TO = "sales@nexerapower.com";
const NEXERA_ROUTES = [
    // Distributorship enquiries → Ankit (not sales@): the contact / home forms' "Distributorship", the
    // partner form's "Distributor application" and the call-back widget's "Becoming a distributor".
    // Datasheet requests stay with sales@, as do EPC / installer partnerships.
    ["to" => "ankit@nexerapower.com", "sources" => ["full", "partner", "quick"], "interests" => ["distributor"], "except_enquiry" => ["Datasheet request"]],
];
const NEXERA_FROM = "no-reply@nexerapower.com";
const RATE_LIMIT = 5;        // enquiries …
const RATE_WINDOW = 3600;    // … per this many seconds, per IP
const MIN_FILL_MS = 3000;    // at least 3 s from opening the form to sending it
// The forms' "I am interested in" options (src/lib/enquiry.js FORM_INTERESTS), as the email names them.
const INTERESTS = [
    "home" => "Residential storage",
    "ci" => "Commercial & Industrial",
    "utility" => "Utility-scale",
    "epc" => "EPC / installer partnership",
    "distributor" => "Distributorship",
    "oem" => "Brand / OEM partnership",
];
// The call-back widget keeps its own four chips (src/lib/enquiry.js INTERESTS): its email names the chip chosen.
const QUICK_INTERESTS = [
    "home" => "Home storage",
    "ci" => "Business / C&I",
    "utility" => "Utility-scale",
    "distributor" => "Becoming a distributor",
];
// An optional field left empty, as the email shows it.
const NOT_GIVEN = "Not given";
const STATE_MESSAGE = "Please choose your state or union territory.";
const SOURCES = ["full", "quick", "partner", "lp"];
// The landing pages (source "lp"): the `lp` value -> the page's name (Zoho: "Google Ads LP: <name>") and the
// interest it stands for (Hospitals has none of its own: C&I).
const LP_PAGES = [
    "commercial-industrial" => ["name" => "C&I", "interest" => "ci"],
    "residential" => ["name" => "Residential", "interest" => "home"],
    "utility" => ["name" => "Utility", "interest" => "utility"],
    "hospitals" => ["name" => "Hospitals", "interest" => "ci"],
];
// The landing pages' tracking values (source "lp" only) and their longest kept length.
const LP_TRACKING = ["utm_source" => 100, "utm_medium" => 100, "utm_campaign" => 150, "gclid" => 200, "page_url" => 500];
/**
 * Whether a landing page's forms require email and state: <web root>/lp/form-rules.json (the landing-page
 * build writes it from its site.config.js FORM_RULES: { "<page>": { "REQUIRE_EMAIL": bool, "REQUIRE_STATE":
 * bool } }). Missing file, page or value: required (the stricter rule).
 */
function lp_rules(string $page): array {
    static $all = null;
    if ($all === null) {
        $all = @json_decode((string) @file_get_contents(dirname(__DIR__) . DIRECTORY_SEPARATOR . "lp" . DIRECTORY_SEPARATOR . "form-rules.json"), true);
        if (!is_array($all)) $all = [];
    }
    $r = isset($all[$page]) && is_array($all[$page]) ? $all[$page] : [];
    return ["email" => ($r["REQUIRE_EMAIL"] ?? true) !== false, "state" => ($r["REQUIRE_STATE"] ?? true) !== false];
}
// The field rules (as in src/lib/enquiry.js): length limits, minimum lengths and letters.
const LIMITS = ["name" => 60, "mobile" => 20, "email" => 160, "company" => 100, "city" => 80, "requirement" => 100, "message" => 1000, "page" => 200];
const MIN_LEN = ["name" => 2, "company" => 2, "city" => 2, "requirement" => 2, "message" => 10];
const MIN_LETTERS = ["name" => 2, "company" => 2, "city" => 3, "requirement" => 2, "message" => 5];
const MESSAGES = [
    "name" => "Please enter your full name.",
    "company" => "Please enter your company name.",
    "email" => "Please enter a valid email address.",
    "mobile" => "Please enter a valid mobile number.",
    "city" => "Please enter your city or location.",
    "requirement" => "Please add a unit, e.g. 500 kWh, 2 MW or 3 systems.",
    "message" => "Please write a few words about your requirement.",
    "interest" => "Please choose what you're interested in.",
];

/** The address an enquiry is emailed to (NEXERA_ROUTES, else NEXERA_LEADS_TO). */
function nexera_recipient(string $source, string $interest, array $details): string {
    foreach (NEXERA_ROUTES as $r) {
        if (!in_array($source, $r["sources"] ?? [], true) || !in_array($interest, $r["interests"] ?? [], true)) continue;
        if (in_array((string) ($details["enquiry"] ?? ""), $r["except_enquiry"] ?? [], true)) continue;
        return (string) $r["to"];
    }
    return NEXERA_LEADS_TO;
}

// api/zoho-retry.php (the retry cron) includes this file for the constants above only.
if (defined("NEXERA_ZOHO_CRON")) return;

header("Content-Type: application/json; charset=utf-8");
header("X-Content-Type-Options: nosniff");
header("Cache-Control: no-store");

function respond(int $status, array $body): void {
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_SLASHES);
    exit;
}
/**
 * Sends the visitor's answer and closes the connection, then carries on (for the Zoho CRM step). The
 * response is complete (Content-Length) and handed over before anything else runs.
 */
function respond_then_continue(int $status, array $body): void {
    $json = json_encode($body, JSON_UNESCAPED_SLASHES);
    ignore_user_abort(true);
    http_response_code($status);
    header("Content-Length: " . strlen($json));
    header("Connection: close");
    echo $json;
    if (function_exists("fastcgi_finish_request")) {
        fastcgi_finish_request();
    } elseif (function_exists("litespeed_finish_request")) {
        litespeed_finish_request();
    } else {
        while (ob_get_level() > 0) @ob_end_flush();
        flush();
    }
}
/** The State options (api/indian-states.json); null if the file can't be read. */
function state_list(): ?array {
    $list = @json_decode((string) @file_get_contents(__DIR__ . DIRECTORY_SEPARATOR . "indian-states.json"), true);
    return is_array($list) && count($list) > 0 ? $list : null;
}
function len(string $s): int {
    return function_exists("mb_strlen") ? mb_strlen($s, "UTF-8") : strlen($s);
}
/** A header-safe value: no CR / LF / other control characters. */
function header_safe(string $s): string {
    return trim(preg_replace('/[\x00-\x1F\x7F]+/', " ", $s) ?? "");
}
/** Trimmed, with runs of spaces collapsed (a multi-line value keeps its line breaks). */
function tidy(string $s, bool $multiline = false): string {
    $s = preg_replace($multiline ? '/[^\S\n]+/u' : '/\s+/u', " ", $s) ?? "";
    return trim(preg_replace('/ ?\n ?/u', "\n", $s) ?? "");
}
function letters(string $s): int {
    return (int) preg_match_all('/\p{L}/u', $s);
}
/** One digit repeated, or each digit one more than the last (1234567890, 0123456789). */
function junk_digits(string $d): bool {
    if (preg_match('/^(\d)\1+$/', $d)) return true;
    for ($i = 1; $i < strlen($d); $i++) {
        if ((int) $d[$i] !== ((int) $d[$i - 1] + 1) % 10) return false;
    }
    return true;
}
/** An Indian mobile (+91 / 91 / 0 and 10 digits from 6–9) or an international +<8–15 digits>. */
function valid_mobile(string $m): bool {
    if (preg_match('/^(?:\+91|91|0)?([6-9]\d{9})$/', $m, $x)) return !junk_digits($x[1]);
    // +91 is India: held to the Indian rule above, never accepted as "international".
    if (preg_match('/^\+(?!91)\d{8,15}$/', $m)) return !junk_digits(substr($m, 1));
    return false;
}
/** Whether a filled-in value passes its field's rule (src/lib/enquiry.js `passes`). */
function valid_field(string $k, string $v): bool {
    switch ($k) {
        case "name":
            return len($v) >= MIN_LEN["name"] && len($v) <= LIMITS["name"] && preg_match("/^[\\p{L}\\p{M} .'’-]+$/u", $v) && letters($v) >= MIN_LETTERS["name"];
        case "email":
            if (len($v) > LIMITS["email"] || !preg_match('/^[A-Za-z0-9!#$%&\'*+\/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&\'*+\/=?^_`{|}~-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/', $v)) return false;
            $at = strrpos($v, "@");
            // Gmail's own rule: 6–30 characters before the @ (a +tag after the username doesn't count).
            if (in_array(strtolower(substr($v, $at + 1)), ["gmail.com", "googlemail.com"], true)) {
                $user = explode("+", substr($v, 0, $at))[0];
                return strlen($user) >= 6 && strlen($user) <= 30;
            }
            return true;
        case "mobile":
            return valid_mobile($v);
        default: // company, city, requirement, message
            return len($v) >= MIN_LEN[$k] && len($v) <= LIMITS[$k] && letters($v) >= MIN_LETTERS[$k];
    }
}

if (($_SERVER["REQUEST_METHOD"] ?? "") !== "POST") {
    header("Allow: POST");
    respond(405, ["ok" => false, "error" => "method_not_allowed"]);
}
if (stripos($_SERVER["CONTENT_TYPE"] ?? "", "application/json") === false) {
    respond(415, ["ok" => false, "error" => "json_required"]);
}
$raw = file_get_contents("php://input", false, null, 0, 32768);
$in = json_decode((string) $raw, true);
if (!is_array($in)) respond(400, ["ok" => false, "error" => "bad_request"]);

$text = function (string $k) use ($in): string {
    $v = isset($in[$k]) && is_scalar($in[$k]) ? (string) $in[$k] : "";
    // keep newlines in free text, drop other control characters
    return trim(preg_replace('/[\x00-\x09\x0B\x0C\x0E-\x1F\x7F]/', "", $v) ?? "");
};
// Single-line fields never span lines (header_safe); only the message keeps its line breaks.
$name = tidy(header_safe($text("name")));
$mobile = preg_replace('/[\s().\-]/', "", $text("mobile")) ?? "";
$email = tidy(header_safe($text("email")));
$company = tidy(header_safe($text("company")));
$city = tidy(header_safe($text("city")));
$state = tidy(header_safe($text("state")));
$hasState = array_key_exists("state", $in);
$requirement = tidy(header_safe($text("requirement")));
$interest = $text("interest");
$message = tidy($text("message"), true);
$page = header_safe($text("page"));
$honeypot = $text("website");
$source = $text("source") !== "" ? $text("source") : "full";
$startedAt = isset($in["startedAt"]) && is_numeric($in["startedAt"]) ? (float) $in["startedAt"] : 0;
$sentAt = isset($in["sentAt"]) && is_numeric($in["sentAt"]) ? (float) $in["sentAt"] : 0;
// The landing pages only: which page (it sets the interest) and the tracking values (single-line, cut to
// their length; anything else in `tracking` is ignored).
$lp = null;
$tracking = [];
$lpRequire = ["email" => false, "state" => false]; // the site's own forms: as before
if ($source === "lp") {
    $lp = LP_PAGES[$text("lp")] ?? null;
    $lpRequire = lp_rules($text("lp"));
    if ($lp !== null) $interest = $lp["interest"];
    if (isset($in["tracking"]) && is_array($in["tracking"])) {
        foreach (LP_TRACKING as $k => $max) {
            $v = isset($in["tracking"][$k]) && is_scalar($in["tracking"][$k]) ? tidy(header_safe((string) $in["tracking"][$k])) : "";
            if ($v !== "") $tracking[$k] = function_exists("mb_substr") ? mb_substr($v, 0, $max, "UTF-8") : substr($v, 0, $max);
        }
    }
}

// Spam: honeypot and minimum fill time.
if ($honeypot !== "") respond(400, ["ok" => false, "error" => "rejected"]);
$elapsed = $sentAt - $startedAt;
if ($startedAt <= 0 || $sentAt <= 0 || $elapsed < MIN_FILL_MS || $elapsed > 86400000) {
    respond(400, ["ok" => false, "error" => "too_fast"]);
}

// Validation: { field: message }, the forms' own messages.
$errors = [];
$partner = $source === "partner";
$required = ["name" => true, "mobile" => !$partner, "email" => $partner || $lpRequire["email"], "company" => $partner || $interest === "oem", "city" => $partner];
foreach (["name", "company", "email", "mobile", "city", "requirement", "message"] as $k) {
    $v = (string) ${$k};
    if ($v === "" ? !empty($required[$k]) : !valid_field($k, $v)) $errors[$k] = MESSAGES[$k];
}
if (!array_key_exists($interest, INTERESTS)) $errors["interest"] = MESSAGES["interest"];
// State: one of the list. (If the list file were ever missing, any short plain name is accepted rather
// than turning every enquiry away.) A landing page that requires it: checked even when not sent.
if ($hasState || $lpRequire["state"]) {
    $states = state_list();
    $okState = $states !== null ? in_array($state, $states, true) : ($state !== "" && len($state) <= 60 && preg_match("/^[\\p{L} .'-]+$/u", $state));
    if (!$okState) $errors["state"] = STATE_MESSAGE;
}
if (!in_array($source, SOURCES, true)) $errors["source"] = "Please reload the page and try again.";
if ($source === "lp" && $lp === null) $errors["lp"] = "Please reload the page and try again.";
if (len($page) > LIMITS["page"]) $errors["page"] = "Please reload the page and try again.";
// Extra context from a form (product, site, proposal …): short string values only.
$details = [];
if (isset($in["details"]) && is_array($in["details"])) {
    foreach (array_slice($in["details"], 0, 12, true) as $k => $v) {
        if (!is_string($k) || !is_scalar($v)) continue;
        $key = substr(preg_replace('/[^a-z0-9_]/i', "", $k) ?? "", 0, 30);
        $val = trim(preg_replace('/[\x00-\x1F\x7F]+/', " ", (string) $v) ?? "");
        if ($key === "" || $val === "") continue;
        if (len($val) > 500) $errors["details"] = "Please shorten your answers and try again.";
        $details[$key] = $val;
    }
}
if ($errors) respond(422, ["ok" => false, "error" => "validation", "fields" => $errors]);

// Rate limit: 5 per IP per hour. Stored outside the web root when possible.
function rate_dir(): ?string {
    $root = rtrim($_SERVER["DOCUMENT_ROOT"] ?? "", "/\\");
    $candidates = [];
    if ($root !== "") $candidates[] = dirname($root) . DIRECTORY_SEPARATOR . "nexera-private" . DIRECTORY_SEPARATOR . "ratelimit";
    $candidates[] = __DIR__ . DIRECTORY_SEPARATOR . "private" . DIRECTORY_SEPARATOR . "ratelimit";
    foreach ($candidates as $dir) {
        if (!is_dir($dir)) @mkdir($dir, 0700, true);
        if (is_dir($dir) && is_writable($dir)) {
            // In-web-root fallback: make sure the folder can never be fetched.
            if (str_starts_with($dir, __DIR__)) {
                $ht = __DIR__ . DIRECTORY_SEPARATOR . "private" . DIRECTORY_SEPARATOR . ".htaccess";
                if (!is_file($ht)) @file_put_contents($ht, "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n  Order allow,deny\n  Deny from all\n</IfModule>\n");
            }
            return $dir;
        }
    }
    return null;
}
$dir = rate_dir();
if ($dir === null) respond(503, ["ok" => false, "error" => "unavailable"]);
$ip = $_SERVER["REMOTE_ADDR"] ?? "unknown";
// The landing pages count on their own (a separate file per IP), so they never use up the site forms' 5.
$file = $dir . DIRECTORY_SEPARATOR . hash("sha256", ($source === "lp" ? "nexera-lp|" : "nexera|") . $ip) . ".json";
$now = time();
$fh = @fopen($file, "c+");
if (!$fh) respond(503, ["ok" => false, "error" => "unavailable"]);
flock($fh, LOCK_EX);
$hits = json_decode((string) stream_get_contents($fh), true);
$hits = is_array($hits) ? array_values(array_filter($hits, fn($t) => is_int($t) && $t > $now - RATE_WINDOW)) : [];
if (count($hits) >= RATE_LIMIT) {
    flock($fh, LOCK_UN);
    fclose($fh);
    header("Retry-After: " . RATE_WINDOW);
    respond(429, ["ok" => false, "error" => "rate_limited"]);
}
$hits[] = $now;
ftruncate($fh, 0);
rewind($fh);
fwrite($fh, json_encode($hits));
flock($fh, LOCK_UN);
fclose($fh);

// The email.
$when = (new DateTime("now", new DateTimeZone("Asia/Kolkata")))->format("d M Y, H:i") . " IST";
$quick = $source === "quick";
$label = $quick ? (QUICK_INTERESTS[$interest] ?? INTERESTS[$interest]) : INTERESTS[$interest];
$isLp = $lp !== null;
$kind = $quick ? "Call-back request" : ($partner ? "Partner enquiry" : ($isLp ? "Landing page enquiry (" . $lp["name"] . ")" : "New website enquiry"));
$lines = [
    ...($quick ? ["Source: Homepage quick call-back strip", ""] : []),
    ...($partner ? ["Source: Become a Partner form", ""] : []),
    ...($isLp ? ["Source: Google Ads LP: " . $lp["name"], ""] : []),
    $kind,
    "",
    // The form's fields, in the form's order; an optional one left empty says so.
    "Name:          $name",
    "Mobile:        " . ($mobile !== "" ? $mobile : NOT_GIVEN),
    "Email:         " . ($email !== "" ? $email : NOT_GIVEN),
    "Company:       " . ($company !== "" ? $company : NOT_GIVEN),
    ...(!$isLp || $city !== "" ? ["City:          " . ($city !== "" ? $city : NOT_GIVEN)] : []),
    ...($hasState ? ["State:         $state"] : []),
    "Interested in: $label",
    ...($quick || ($isLp && $requirement === "") ? [] : [($partner ? "Requirement:   " : "Project size:  ") . ($requirement !== "" ? $requirement : NOT_GIVEN)]),
    $message !== "" ? "Message:" : "Message:       " . NOT_GIVEN,
];
if ($message !== "") $lines[] = $message;
// Context the form adds (the enquiry kind, a product, the Solutions topics …).
if ($details) $lines[] = "";
foreach ($details as $k => $v) $lines[] = str_pad(ucfirst(str_replace("_", " ", $k)) . ":", 15) . $v;
// The landing pages' tracking values (UTMs, gclid, the full page URL).
if ($tracking) $lines[] = "";
$trackLabels = ["utm_source" => "UTM source:", "utm_medium" => "UTM medium:", "utm_campaign" => "UTM campaign:", "gclid" => "gclid:", "page_url" => "Page URL:"];
foreach ($tracking as $k => $v) $lines[] = str_pad($trackLabels[$k], 15) . $v;
array_push($lines, "", "Page:          " . ($page !== "" ? $page : "—"), "Received:      $when");
$body = implode("\n", $lines) . "\n";

$subject = "=?UTF-8?B?" . base64_encode(header_safe("$kind: $label – $name")) . "?=";
$headers = [
    "From: NexEra PowerTech website <" . NEXERA_FROM . ">",
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: 8bit",
];
if ($email !== "") $headers[] = "Reply-To: " . header_safe($email);

$to = header_safe(nexera_recipient($source, $interest, $details));
$sent = $to !== "CHANGE_ME@example.com" && @mail($to, $subject, $body, implode("\r\n", $headers), "-f" . NEXERA_FROM);
if (!$sent) respond(502, ["ok" => false, "error" => "send_failed"]);

// Zoho CRM — only now that the email has gone. Switched off (the default), or if anything about it
// fails to load: the answer is exactly as before. Switched on: the visitor gets their answer first,
// then the Lead is sent (and queued for a retry if Zoho doesn't clearly accept it).
$zoho = null;
try {
    define("NEXERA_API", true);
    require_once __DIR__ . DIRECTORY_SEPARATOR . "zoho.php";
    $zoho = nexera_zoho_config();
} catch (Throwable $e) {
    $zoho = null;
}
if (!$zoho || empty($zoho["enabled"])) respond(200, ["ok" => true]);

respond_then_continue(200, ["ok" => true]);
try {
    @set_time_limit(60);
    nexera_zoho_after_enquiry($zoho, [
        "source" => $source,
        "name" => $name,
        "mobile" => $mobile,
        "email" => $email,
        "company" => $company,
        "city" => $city,
        "state" => $state,
        "interest" => $label,
        "requirement" => $requirement,
        "message" => $message,
        "details" => $details,
        "page" => $page,
        "lp" => $isLp ? $lp["name"] : "",
        "tracking" => $tracking,
        "host" => header_safe($_SERVER["HTTP_HOST"] ?? ""),
        "received" => $when,
        "to" => $to,
    ]);
} catch (Throwable $e) {
    // Never reaches the visitor (they already have their answer); the email has been delivered.
}
exit;
