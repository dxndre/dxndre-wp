<?php
/** Optional portfolio media, with closed demos and accessible static fallbacks. */
defined('ABSPATH') || exit;
function dx_before_after_markup($before,$after) {
	if(!is_scalar($before)||!is_scalar($after))return '';
	$before=absint($before);$after=absint($after);
	if(!dx_showcase_public_asset($before)||!dx_showcase_public_asset($after)||$before===$after)return '';
	$id=wp_unique_id('dx-compare-');
	return '<figure class="dx-media-comparison" data-media-comparison><div class="dx-media-comparison__frame"><figure class="dx-media-comparison__before">'.wp_get_attachment_image($before,'large',false,['loading'=>'lazy','decoding'=>'async']).'<figcaption>Before</figcaption></figure><figure class="dx-media-comparison__after">'.wp_get_attachment_image($after,'large',false,['loading'=>'lazy','decoding'=>'async']).'<figcaption>After</figcaption></figure></div><div data-comparison-control hidden><label for="'.esc_attr($id).'">Reveal the after image</label><input id="'.esc_attr($id).'" type="range" min="0" max="100" value="50" aria-valuetext="50% of the after image revealed"><output for="'.esc_attr($id).'">50%</output></div><p class="dx-media-error" role="status" hidden>The comparison could not be loaded. The available images remain below.</p></figure>';
}
add_shortcode('dx_before_after',function($attributes){$a=shortcode_atts(['before'=>0,'after'=>0],$attributes);return dx_before_after_markup($a['before'],$a['after']);});
function dx_project_media_markup($id) {
	$data=dx_showcase_data($id);$html=dx_before_after_markup($data['before_id']??0,$data['after_id']??0);
	foreach(['desktop_id'=>'Desktop preview','mobile_id'=>'Mobile preview'] as $key=>$caption)if(!empty($data[$key])&&dx_showcase_public_asset($data[$key]))$html.='<figure class="dx-device-preview '.($key==='mobile_id'?'dx-device-preview--mobile':'').'">'.wp_get_attachment_image($data[$key],'large',false,['loading'=>'lazy','decoding'=>'async']).'<figcaption>'.esc_html($caption).'</figcaption></figure>';
	if(!empty($data['video_id'])&&dx_showcase_public_asset($data['video_id'],'video'))$html.='<figure><video controls playsinline preload="none"'.(!empty($data['desktop_id'])&&dx_showcase_public_asset($data['desktop_id'])?' poster="'.esc_url(wp_get_attachment_image_url($data['desktop_id'],'large')).'"':'').'><source src="'.esc_url(wp_get_attachment_url($data['video_id'])).'" type="'.esc_attr(get_post_mime_type($data['video_id'])).'">Your browser cannot play this recording.</video><figcaption>Project screen recording</figcaption></figure>';
	// Only this built-in demonstration is registered; no CMS scripts or iframes run.
	if(($data['demo_id']??'')==='spacing'){$label=wp_unique_id('dx-demo-spacing-');$html.='<section class="dx-spacing-demo" data-spacing-demo><h3>Interactive spacing example</h3><p>Adjust spacing to explore how it changes the example layout.</p><label for="'.esc_attr($label).'">Spacing</label><input id="'.esc_attr($label).'" type="range" min="0" max="48" value="16" step="4"><output>16 px</output><div data-spacing-example><span>Example one</span><span>Example two</span><span>Example three</span></div></section>';}
	return $html?'<section class="dx-project-media" aria-label="Project media">'.$html.'</section>':'';
}
add_filter('the_content',function($content){if(is_singular('project')&&in_the_loop()&&is_main_query()&&!post_password_required())$content.=dx_project_media_markup(get_the_ID());return $content;},35);
add_action('wp_enqueue_scripts',function(){global $post;if(is_singular('project')||($post instanceof WP_Post&&has_shortcode($post->post_content,'dx_before_after')))wp_enqueue_script('dx-project-media',get_theme_file_uri('/assets/project-media.js'),[],filemtime(get_theme_file_path('/assets/project-media.js')),true);});
