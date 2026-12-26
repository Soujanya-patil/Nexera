<?php
/*
 * The landing pages' (/lp/, source "lp") extra values -> the Zoho webform field each goes to.
 * Read by api/zoho.php. Requested directly it does nothing.
 *
 * Put the webform's field code (e.g. "LEADCF21", from the "Nexera Website Enquiry Form" source code) once the
 * field exists on the webform. Left "": the value goes into the Lead's Description, as the site's forms do
 * today (e.g. "UTM: utm_source=google, utm_medium=cpc", "gclid: …", "Page: https://…").
 * Only this file changes when the codes arrive. They are not secret (they are in the webform's own source).
 */
if (!defined("NEXERA_API")) {
    http_response_code(404);
    exit;
}
return [
    "landing_page" => "",        // "C&I" | "Residential" | "Utility" | "Hospitals"
    "lead_source_detail" => "LEADCF2",  // "Google Ads LP: <page>"
    "utm_source" => "LEADCF5",
    "utm_medium" => "LEADCF6",
    "utm_campaign" => "LEADCF7",
    "business_entity" => "LEADCF30",  // "Nexera" (mandatory on the webform)
    "gclid" => "",               // no webform field: Description
    "page_url" => "",            // no webform field: Description (the full landing page URL, with its query string)
];
