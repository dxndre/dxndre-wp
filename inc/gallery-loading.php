<?php
/** Row-triggered thumbnail/large variants for gallery photographs. */
defined('ABSPATH') || exit;
function dx_gallery_dimensions($id) {
	$meta = wp_get_attachment_metadata($id);
	if (empty($meta['width']) || empty($meta['height'])) { $file = get_attached_file($id); $size = $file && is_file($file) ? wp_getimagesize($file) : false; return $size ? [$size[0], $size[1]] : [1,1]; }
	return [(int)$meta['width'], (int)$meta['height']];
}
function dx_gallery_placeholder() { return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/%3E'; }
add_filter('wp_get_attachment_image_attributes', static function ($attributes, $attachment, $size) {
	if (!(is_page([555,1576]) || is_singular('gym-review')) || ($attributes['loading'] ?? '') === 'eager') return $attributes;
	$attributes['data-photo-thumb'] = wp_get_attachment_image_url($attachment->ID, 'thumbnail');
	$attributes['data-photo-large'] = wp_get_attachment_image_url($attachment->ID, 'large');
	$attributes['data-photo-medium'] = $attributes['data-photo-large'];
	[$width,$height] = dx_gallery_dimensions($attachment->ID);
	$attributes['width']=$width; $attributes['height']=$height;
	$attributes['style']=($attributes['style'] ?? '').';aspect-ratio:'.$width.'/'.$height.';';
	$attributes['src'] = dx_gallery_placeholder();
	$attributes['loading'] = 'lazy';
	unset($attributes['srcset'], $attributes['sizes']);
	return $attributes;
}, 30, 3);
add_filter('the_content', static function ($content) {
	if (!(is_page([555,1576]) || is_singular('gym-review')) || !class_exists('WP_HTML_Tag_Processor')) return $content;
	$html = new WP_HTML_Tag_Processor($content);
	while ($html->next_tag('IMG')) {
		if ($html->get_attribute('data-photo-thumb')) continue;
		if (!preg_match('/\bwp-image-(\d+)\b/', (string)$html->get_attribute('class'), $match)) continue;
		if ($html->get_attribute('loading') === 'eager') continue;
		$id = (int)$match[1];
		$html->set_attribute('data-photo-thumb', wp_get_attachment_image_url($id,'thumbnail'));
		$html->set_attribute('data-photo-large', wp_get_attachment_image_url($id,'large'));
		$html->set_attribute('data-photo-medium', wp_get_attachment_image_url($id,'large'));
		[$width,$height] = dx_gallery_dimensions($id);
		$html->set_attribute('width',$width); $html->set_attribute('height',$height);
		$html->set_attribute('style',($html->get_attribute('style') ?? '').';aspect-ratio:'.$width.'/'.$height.';');
		$html->set_attribute('src', dx_gallery_placeholder());
		$html->set_attribute('loading','lazy');
		$html->remove_attribute('srcset'); $html->remove_attribute('sizes');
	}
	return $html->get_updated_html();
}, 30);
