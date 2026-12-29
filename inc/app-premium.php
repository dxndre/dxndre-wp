<?php
/** Dedicated app presentation. No website or marketplace hooks render this shell. */
defined('ABSPATH') || exit;
function dxp_context() {
	if (!is_file(get_theme_file_path('/build/apps-premium.asset.php'))) return null;
	$c = dx_app_context();
	return $c && !$c['product'] ? $c : null;
}
function dxp_icon($name) {
	$paths = [
		'overview'=>'<path d="m3 11 9-8 9 8v10h-6v-7H9v7H3z"/>',
		'league'=>'<path d="M4 20V12h3v8m4 0V7h3v13m4 0V3h3v17"/>',
		'map'=>'<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
		'compare'=>'<path d="M4 3h12v14H4zM9 8h12v13H9M12 4v7m-3-3h7"/>',
		'more'=>'<circle cx="4" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="20" cy="12" r="1"/>',
		'routes'=>'<rect x="4" y="3" width="16" height="16" rx="2"/><path d="M4 12h16M7 19v3m10-3v3M7 16h1m8 0h1"/>',
		'saved'=>'<path d="M5 3h14v18l-7-5-7 5z"/>',
		'stories'=>'<rect x="3" y="3" width="18" height="18"/><path d="m3 17 6-6 4 4 4-7 4 9"/>',
		'settings'=>'<path d="m9 3-1 3-3 1v3l-2 2 2 2v3l3 1 1 3h6l1-3 3-1v-3l2-2-2-2V7l-3-1-1-3z"/><circle cx="12" cy="12" r="3"/>',
	];
	return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'.($paths[$name] ?? $paths['more']).'</svg>';
}
add_filter('body_class', static function($classes) {
	if ($c = dxp_context()) {
		$classes[] = 'dx-app-premium';
		$classes[] = 'dx-app--'.$c['app'];
	}
	return $classes;
}, 1100);
add_action('wp_enqueue_scripts', static function() {
	if (!dxp_context()) return;
	$file = get_theme_file_path('/build/apps-premium.asset.php');
	if (!is_file($file)) return;
	$asset = include $file;
	wp_enqueue_style('dx-app-premium', get_theme_file_uri('/build/style-apps-premium.css'), ['dx-apps'], $asset['version']);
	wp_enqueue_script('dx-app-premium', get_theme_file_uri('/build/apps-premium.js'), array_merge(['dx-apps'], $asset['dependencies']), $asset['version'], true);
}, 200);
add_action('wp_body_open', static function() {
	$c = dxp_context();
	if (!$c) return;
	$app = dx_app_current();
	$fitness = $c['app'] === 'fitness';
	$route = preg_match('~^route/([a-zA-Z0-9]{1,6})$~D', $c['path'], $match) ? strtolower($match[1]) : '';
	$nav = $fitness ? [
		'overview'=>['Overview',$app['scope']],
		'league'=>['League',$app['scope'].'workspace/#view=league'],
		'map'=>['Explore',$app['scope'].'workspace/#view=map'],
		'compare'=>['Compare',$app['scope'].'workspace/#view=compare'],
	] : [
		'routes'=>['Routes',$app['scope']],
		'map'=>['Map',($route ? $app['scope'].'route/'.$route.'/?view=explorer' : $app['scope'].'?pane=map')],
		'saved'=>['Saved',$app['scope'].'saved/'],
		'stories'=>['Stories',($route ? $app['scope'].'route/'.$route.'/?view=stories' : $app['scope'].'?pane=stories')],
	];
	?>
	<header class="dxp-header"><a class="dxp-wordmark" href="<?php echo esc_url($app['scope']); ?>" aria-label="<?php echo esc_attr($app['name']); ?>"><b>dx<span>.</span></b><span><?php echo $fitness ? 'Fitness' : 'Transit'; ?></span></a><nav class="dxp-navigation" aria-label="<?php echo esc_attr($app['name'].' primary'); ?>"><?php foreach ($nav as $key=>$item): ?><a data-dxp-nav="<?php echo esc_attr($key); ?>" href="<?php echo esc_url($item[1]); ?>"><?php echo dxp_icon($key); ?><span><?php echo esc_html($item[0]); ?></span></a><?php endforeach; ?><button type="button" data-dxp-more aria-haspopup="dialog"><?php echo dxp_icon('more'); ?><span>More</span></button></nav><a class="dxp-settings" href="<?php echo esc_url($app['scope'].'settings/'); ?>" aria-label="Application settings"><?php echo dxp_icon('settings'); ?></a></header>
	<?php
	$photo = null;
	if ($fitness) {
		$data = dxgym_data();
		foreach ($data['gyms'] as $gym) if (!empty($gym['image'])) { $photo = $gym['image']; break; }
	} elseif (function_exists('dxb_photos')) {
		foreach (dxb_photos() as $image) if (!empty($image['id'])) { $photo = wp_get_attachment_image_url((int)$image['id'], 'large'); break; }
	}
	if ($photo) echo '<div class="dxp-atmosphere" aria-hidden="true" style="--dxp-photo:url(\''.esc_url(set_url_scheme($photo)).'\')"></div>';
}, 6);

/** Only locally bundled public presentation fonts are eligible for offline caching. */
function dxp_public_font_assets() {
 $assets=[];
 foreach (['space-grotesk-latin','outfit-latin'] as $font) {
  foreach (glob(get_theme_file_path('/build/fonts/'.$font.'.*.woff2')) ?: [] as $path) $assets[]=get_theme_file_uri('/build/fonts/'.basename($path));
 }
 foreach (glob(get_theme_file_path('/build/fonts/railway.*.woff')) ?: [] as $path) $assets[]=get_theme_file_uri('/build/fonts/'.basename($path));
 return $assets;
}
add_action('wp_head', static function() {
 $c=dxp_context(); if(!$c)return;
 $key='dx.'.$c['app'].'.preferences.v1';
 echo '<script>try{const p=JSON.parse(localStorage.getItem('.wp_json_encode($key).')||"null"),s=p?.settings||{};document.documentElement.dataset.appAppearance=["light","dark"].includes(s.appearance)?s.appearance:matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";document.documentElement.dataset.appMotion=s.motion==="reduce"?"reduce":"system"}catch(e){}</script>';
}, 1);
