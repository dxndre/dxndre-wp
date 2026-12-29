<?php
/** Public visual context, using the existing supplied photographic archive. */
defined('ABSPATH') || exit;
add_action('wp_head', static function () {
 if (!is_page('pricing-calculator')) return;
 $photos = get_option('dx_photography_editorial_set', []);
 $id = (int) ($photos[1]['id'] ?? $photos[0]['id'] ?? 0);
 $source = $id ? wp_get_attachment_image_url($id, 'full') : get_theme_file_uri('/assets/img/n118-sunset.webp');
 echo '<script>window.dxDecemberVisuals=' . wp_json_encode(['scenic'=>$source], JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) . ';</script>';
}, 30);
