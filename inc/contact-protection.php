<?php
/** Layered, server-validated protection for the public enquiry form. */
defined('ABSPATH') || exit;
function dx_contact_challenge() {
	$issued = time();
	$payload = $issued . '.' . wp_generate_password(24, false, false);
	return $payload . '.' . hash_hmac('sha256', $payload, wp_salt('auth'));
}
add_action('rest_api_init', static function () {
	register_rest_route('dx-site/v1', '/contact-challenge', [
		'methods'=>'GET', 'permission_callback'=>'__return_true',
		'callback'=>static function () { $response = new WP_REST_Response(['token'=>dx_contact_challenge()]); $response->header('Cache-Control','no-store, private'); return $response; },
	]);
});
add_filter('fluentform/honeypot_status', static fn($enabled, $id) => (int)$id === 3 || $enabled, 10, 2);
add_action('fluentform/form_element_start', static function ($form) {
	if ((int)$form->id !== 3) return;
	echo '<input type="hidden" name="dx_contact_challenge" value="' . esc_attr(dx_contact_challenge()) . '">';
});
add_filter('fluentform/validation_errors', static function ($errors, $data, $form) {
	if ((int)$form->id !== 3) return $errors;
	$token = is_string($data['dx_contact_challenge'] ?? null) ? $data['dx_contact_challenge'] : '';
	$parts = explode('.', $token);
	$valid = count($parts) === 3 && ctype_digit($parts[0]) && preg_match('/^[a-zA-Z0-9]{24}$/D', $parts[1]) && hash_equals(hash_hmac('sha256', $parts[0].'.'.$parts[1], wp_salt('auth')), $parts[2]);
	$age = $valid ? time() - (int)$parts[0] : -1;
	if (!$valid || $age < 2 || $age > 12 * HOUR_IN_SECONDS) {
		$errors['description'][] = 'Please refresh the page, take a moment to check your message, and try again.';
		return $errors;
	}
	$key = 'dx_contact_rate_' . hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] ?? 'unknown', wp_salt('auth'));
	$count = (int)get_transient($key);
	if ($count >= 8) $errors['description'][] = 'Too many enquiries in a short time. Please try again in ten minutes, or use the email link.';
	if (!$errors) set_transient($key, $count + 1, 10 * MINUTE_IN_SECONDS);
	return $errors;
}, 20, 3);

// Use Fluent Forms' own renderer and verifier when valid reCAPTCHA keys exist.
// Installing/configuring the integration alone does not attach it to a form.
add_filter('option__fluentform_global_form_settings', static function ($settings) {
	$keys = get_option('_fluentform_reCaptcha_details', []);
	if (empty($keys['siteKey']) || empty($keys['secretKey'])) return $settings;
	$settings = is_array($settings) ? $settings : [];
	$type = $settings['misc']['captcha_type'] ?? '';
	if ($type && $type !== 'recaptcha') return $settings;
	$settings['misc']['autoload_captcha'] = true;
	$settings['misc']['captcha_type'] = 'recaptcha';
	return $settings;
}, 20);
