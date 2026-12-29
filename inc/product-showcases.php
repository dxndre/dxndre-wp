<?php
/** Public showcase records. Private LogItDown records are never queried or migrated. */
defined('ABSPATH') || exit;
function dx_showcase_lifecycles() {
	return ['concept'=>'Concept', 'development'=>'In development', 'private_testing'=>'Private testing', 'beta'=>'Beta', 'released'=>'Released', 'archived'=>'Archived'];
}
add_action('init', function () {
	register_post_type('dx_product', ['labels'=>['name'=>'Apps & products','singular_name'=>'Product'], 'public'=>true, 'has_archive'=>false, 'rewrite'=>['slug'=>'apps/product','with_front'=>false], 'show_in_rest'=>false, 'menu_icon'=>'dashicons-smartphone', 'supports'=>['title','editor','excerpt','thumbnail','revisions'], 'map_meta_cap'=>true]);
	register_post_type('dx_product_update', ['labels'=>['name'=>'Product changelog','singular_name'=>'Product update'], 'public'=>false, 'show_ui'=>true, 'show_in_menu'=>'edit.php?post_type=dx_product', 'exclude_from_search'=>true, 'supports'=>['title','editor','revisions'], 'map_meta_cap'=>true]);
	register_post_type('dx_photo_collection', ['labels'=>['name'=>'Photography collections','singular_name'=>'Photography collection'], 'public'=>true, 'has_archive'=>false, 'rewrite'=>['slug'=>'photography/collection','with_front'=>false], 'show_in_rest'=>false, 'menu_icon'=>'dashicons-format-gallery', 'supports'=>['title','editor','excerpt','thumbnail','revisions'], 'map_meta_cap'=>true]);
});
function dx_showcase_public_asset($id, $kind='image') {
	$asset=get_post($id);
	if(!$asset||$asset->post_type!=='attachment'||$asset->post_status==='private'||$asset->post_password)return false;
	if($kind==='image'&&!wp_attachment_is_image($id))return false;
	if($kind==='video'&&strpos((string)get_post_mime_type($id),'video/')!==0)return false;
	if($asset->post_parent){$parent=get_post($asset->post_parent);if($parent&&($parent->post_password||$parent->post_status==='private'||(!is_post_type_viewable($parent->post_type)&&!in_array($parent->post_type,['dx_product','dx_photo_collection'],true))))return false;}
	return true;
}
function dx_showcase_fields($type) {
	if ($type === 'project') return ['before_id'=>['Before image attachment ID (optional)','image'], 'after_id'=>['After image attachment ID (optional)','image'], 'desktop_id'=>['Desktop screenshot attachment ID (optional)','image'], 'mobile_id'=>['Mobile screenshot attachment ID (optional)','image'], 'video_id'=>['Screen recording attachment ID (optional)','video'], 'demo_id'=>['Built-in demo: spacing, or leave blank','demo']];
	if ($type === 'dx_coaching_package') return ['structure'=>['Session structure','textarea'], 'duration'=>['Session duration in minutes (up to 240)','duration'], 'price'=>['Package price in GBP (leave blank until approved)','price'], 'availability'=>['Availability: preparation, open, closed','availability']];
	if ($type === 'dx_product_update') return ['product_id'=>['Product ID','id'], 'version'=>['Version','text'], 'release_date'=>['Release date (YYYY-MM-DD)','date'], 'change_type'=>['Change type: added, changed, fixed, security, deprecated, removed','change']];
	$fields = ['summary'=>['Short introduction','textarea'], 'screenshots'=>['Image attachment IDs, separated by commas','images'], 'featured'=>['Featured (1 or 0)','flag'], 'service_id'=>['Related service ID (optional)','service']];
	if ($type === 'dx_photo_collection') return $fields + ['collection_type'=>['Collection: people, places, brands, events, other','collection']];
	return $fields + ['lifecycle'=>['Lifecycle','lifecycle'], 'platforms'=>['Platforms, one per line','textarea'], 'features'=>['Features, one per line','textarea'], 'version'=>['Current version (optional)','text'], 'release_date'=>['Release date (optional, YYYY-MM-DD)','date'], 'logo_id'=>['Logo attachment ID (optional)','image'], 'video_id'=>['Screen recording attachment ID (optional)','video'], 'support_url'=>['Support URL (HTTPS, optional)','url'], 'download_url'=>['Download URL (released products only, HTTPS)','url'], 'privacy_id'=>['Published privacy page ID (optional)','page'], 'terms_id'=>['Published terms page ID (optional)','page'], 'palette'=>['Palette: standard or sunset (LogItDown showcase only)','palette'], 'faq'=>['FAQs, one question | answer per line (optional)','textarea']];
}
function dx_showcase_normalize($input, $type) {
	if (!is_array($input)) return new WP_Error('showcase_fields', 'Invalid showcase fields.');
	$out=[];
	foreach (dx_showcase_fields($type) as $key=>[$label,$kind]) {
		$v=$input[$key]??'';
		if (!is_string($v) || strlen($v)>12000) return new WP_Error('showcase_field', 'Check the format and length of '.$label.'.');
		$v=trim($v);
		if ($kind==='textarea') $v=sanitize_textarea_field($v);
		elseif ($kind==='url') { if ($v && (!wp_http_validate_url($v) || strtolower((string)wp_parse_url($v,PHP_URL_SCHEME))!=='https')) return new WP_Error('showcase_url', 'Use a valid HTTPS URL for '.$label.'.'); $v=esc_url_raw($v); }
		elseif ($kind==='date') { if ($v && (!preg_match('/^\d{4}-\d{2}-\d{2}$/D',$v) || !($date=DateTimeImmutable::createFromFormat('!Y-m-d',$v,wp_timezone())) || $date->format('Y-m-d')!==$v)) return new WP_Error('showcase_date', 'Use a real YYYY-MM-DD date.'); }
		elseif ($kind==='lifecycle') { $v=$v?:'concept'; if (!isset(dx_showcase_lifecycles()[$v])) return new WP_Error('showcase_status','Choose a valid lifecycle.'); }
		elseif (in_array($kind,['change','collection','palette'],true)) { $allowed=['change'=>['added','changed','fixed','security','deprecated','removed'],'collection'=>['people','places','brands','events','other'],'palette'=>['standard','sunset']][$kind]; $v=$v?:$allowed[0]; if (!in_array($v,$allowed,true)) return new WP_Error('showcase_choice','Choose a valid '.$label.'.'); }
		elseif ($kind==='demo') { if (!in_array($v,['','spacing'],true)) return new WP_Error('showcase_demo','Choose a registered demonstration.'); }
		elseif ($kind==='duration') { if ($v!=='' && (!ctype_digit($v)||(int)$v<1||(int)$v>240)) return new WP_Error('coaching_duration','Use a duration from 1 to 240 minutes.'); }
		elseif ($kind==='price') { if ($v!=='' && (!function_exists('dxbs_minor_units')||is_wp_error(dxbs_minor_units($v)))) return new WP_Error('coaching_price','Enter an approved GBP price with up to two decimal places.'); }
		elseif ($kind==='availability') { $v=$v?:'preparation';if(!in_array($v,['preparation','open','closed'],true))return new WP_Error('coaching_availability','Choose a valid availability.'); }
		elseif ($kind==='flag') $v=$v==='1'?'1':'0';
		elseif ($kind==='images') { $ids=$v?preg_split('/\s*,\s*/',$v):[]; if(count($ids)>12) return new WP_Error('showcase_images','Use up to 12 images per showcase.'); $clean=[]; foreach($ids as $id){if(!ctype_digit($id)||!dx_showcase_public_asset((int)$id))return new WP_Error('showcase_images','Choose existing image attachments.');$clean[]=absint($id);} $v=implode(',',array_unique($clean)); }
		elseif (in_array($kind,['id','image','video','page','service'],true)) {
			if ($v && !ctype_digit($v)) return new WP_Error('showcase_id','Choose a valid record for '.$label.'.');
			$v=absint($v);$post=$v?get_post($v):null;
			if($v && (!$post || ($kind==='id' && $post->post_type!=='dx_product') || ($kind==='image'&&!dx_showcase_public_asset($v)) || ($kind==='video'&&!dx_showcase_public_asset($v,'video')) || ($kind==='page'&&$post->post_type!=='page') || ($kind==='service'&&$post->post_type!=='service'))) return new WP_Error('showcase_id','Choose an existing record for '.$label.'.');
		} else $v=sanitize_text_field($v);
		$out[$key]=$v;
	}
	if ($type==='dx_product_update' && (!$out['product_id'] || !$out['version'] || !$out['release_date'])) return new WP_Error('showcase_update','A changelog needs a product, version and release date.');
	return $out;
}
add_action('add_meta_boxes',function(){foreach(['dx_product','dx_product_update','dx_photo_collection','dx_coaching_package','project'] as $type)add_meta_box('dx-showcase','Showcase details',function($post){wp_nonce_field('dx_showcase_save','dx_showcase_nonce');echo '<p>Use only approved public product or photography information. Omit unavailable assets and URLs. Publication does not mean a product is released. Private application records are separate.</p>';foreach(dx_showcase_fields($post->post_type) as $key=>[$label,$kind]){$value=get_post_meta($post->ID,'_dx_showcase_'.$key,true);echo '<p><label>'.esc_html($label).'<br>';if($kind==='lifecycle'){echo '<select name="dx_showcase['.esc_attr($key).']">';foreach(dx_showcase_lifecycles() as $v=>$name)echo '<option value="'.esc_attr($v).'" '.selected($value?:'concept',$v,false).'>'.esc_html($name).'</option>';echo '</select>';}elseif($kind==='textarea')echo '<textarea class="widefat" rows="4" name="dx_showcase['.esc_attr($key).']">'.esc_textarea($value).'</textarea>';else echo '<input class="widefat" name="dx_showcase['.esc_attr($key).']" value="'.esc_attr($value).'" maxlength="2000">';echo '</label></p>'; }},$type,'normal');});
add_action('save_post',function($id,$post){if(!in_array($post->post_type,['dx_product','dx_product_update','dx_photo_collection','dx_coaching_package','project'],true)||wp_is_post_revision($id)||wp_is_post_autosave($id)||!current_user_can('edit_post',$id)||!isset($_POST['dx_showcase_nonce'])||!is_string($_POST['dx_showcase_nonce'])||!wp_verify_nonce(wp_unslash($_POST['dx_showcase_nonce']),'dx_showcase_save'))return;$data=dx_showcase_normalize(wp_unslash($_POST['dx_showcase']??[]),$post->post_type);if(is_wp_error($data)){set_transient('dx_showcase_notice_'.get_current_user_id(),$data->get_error_message(),MINUTE_IN_SECONDS);return;}foreach($data as $key=>$value)update_post_meta($id,'_dx_showcase_'.$key,$value);},30,2);
add_action('admin_notices',function(){$message=get_transient('dx_showcase_notice_'.get_current_user_id());if($message){delete_transient('dx_showcase_notice_'.get_current_user_id());echo '<div class="notice notice-error"><p>Showcase details were not saved: '.esc_html($message).'</p></div>';}});
function dx_showcase_public_link($id,$type='page') { $post=get_post($id);return $post&&$post->post_type===$type&&$post->post_status==='publish'&&!$post->post_password?get_permalink($post):''; }
function dx_showcase_data($id) { $data=[];foreach(dx_showcase_fields(get_post_type($id)) as $key=>$field)$data[$key]=get_post_meta($id,'_dx_showcase_'.$key,true);return $data; }
function dx_showcase_gallery($images) { $ids=array_slice(array_filter(array_map('absint',explode(',',(string)$images))),0,12);if(!$ids)return;echo '<div class="dx-showcase-gallery">';foreach($ids as $id)if(dx_showcase_public_asset($id))echo '<figure>'.wp_get_attachment_image($id,'large',false,['loading'=>'lazy','decoding'=>'async','sizes'=>'(min-width: 992px) 45vw, 100vw']).'</figure>';echo '</div>'; }
function dx_showcase_list($type='dx_product') {
	$records=get_posts(['post_type'=>$type,'post_status'=>'publish','has_password'=>false,'posts_per_page'=>60,'orderby'=>['menu_order'=>'ASC','date'=>'DESC']]);
	if(!$records)return false;
	usort($records,static fn($a,$b)=>(int)get_post_meta($b->ID,'_dx_showcase_featured',true)<=>(int)get_post_meta($a->ID,'_dx_showcase_featured',true));
	echo '<div class="dx-showcase-grid">';foreach($records as $post){$data=dx_showcase_data($post->ID);echo '<article class="dx-showcase-card">';if(has_post_thumbnail($post)&&dx_showcase_public_asset(get_post_thumbnail_id($post)))echo get_the_post_thumbnail($post,'medium_large',['loading'=>'lazy']);echo '<div>';if($type==='dx_product')echo '<p class="dx-eyebrow">'.esc_html(dx_showcase_lifecycles()[$data['lifecycle']]??'Concept').'</p>';echo '<h2><a href="'.esc_url(get_permalink($post)).'">'.esc_html(get_the_title($post)).'</a></h2>';if($data['summary'])echo '<p>'.esc_html($data['summary']).'</p>';echo '</div></article>'; }echo '</div>';return true;
}
function dx_showcase_detail($id) {
	$data=dx_showcase_data($id);$product=get_post_type($id)==='dx_product';$state=isset(dx_showcase_lifecycles()[$data['lifecycle']??''])?$data['lifecycle']:'concept';
	echo '<article class="dx-showcase '.($product&&get_post_field('post_name',$id)==='logitdown'&&($data['palette']??'')==='sunset'?'dx-showcase--sunset':'').'">';
	echo '<header class="dx-showcase-hero"><p class="dx-eyebrow">'.esc_html($product?'Apps / '.dx_showcase_lifecycles()[$state]:'Photography collection').'</p>';
	if($product&&!empty($data['logo_id'])&&dx_showcase_public_asset(absint($data['logo_id'])))echo wp_get_attachment_image(absint($data['logo_id']),'thumbnail',false,['class'=>'dx-showcase-logo']);
	echo '<h1>'.esc_html(get_the_title($id)).'</h1>';if($data['summary'])echo '<p>'.esc_html($data['summary']).'</p>';
	if($product){if($data['platforms'])echo '<p>'.esc_html(str_replace("\n",' · ',$data['platforms'])).'</p>';if($data['version'])echo '<p>Version '.esc_html($data['version']).'</p>';if($data['release_date'])echo '<p>Release date: <time datetime="'.esc_attr($data['release_date']).'">'.esc_html($data['release_date']).'</time></p>';}
	echo '</header><div class="dx-showcase-content">'.apply_filters('the_content',get_post_field('post_content',$id)).'</div>';
	if($product&&!empty($data['features'])){echo '<section><h2>Features</h2><ul>';foreach(array_slice(explode("\n",$data['features']),0,30) as $feature)if(trim($feature))echo '<li>'.esc_html($feature).'</li>';echo '</ul></section>';}
	dx_showcase_gallery($data['screenshots']);
	if($product&&!empty($data['video_id'])&&dx_showcase_public_asset(absint($data['video_id']),'video')){$source=wp_get_attachment_url(absint($data['video_id']));if($source){echo '<figure><video controls preload="none" playsinline';if(has_post_thumbnail($id)&&dx_showcase_public_asset(get_post_thumbnail_id($id)))echo ' poster="'.esc_url(get_the_post_thumbnail_url($id,'large')).'"';echo '><source src="'.esc_url($source).'" type="'.esc_attr(get_post_mime_type($data['video_id'])).'">Your browser cannot play this recording.</video><figcaption>Product screen recording</figcaption></figure>';}}
	if($product&&!empty($data['faq'])){echo '<section><h2>Questions & support</h2>';foreach(array_slice(explode("\n",$data['faq']),0,20) as $line){$pair=explode('|',$line,2);if(count($pair)===2&&trim($pair[0])&&trim($pair[1]))echo '<details><summary>'.esc_html(trim($pair[0])).'</summary><p>'.esc_html(trim($pair[1])).'</p></details>';}echo '</section>';}
	if($product){$updates=get_posts(['post_type'=>'dx_product_update','post_status'=>'publish','posts_per_page'=>30,'meta_query'=>[['key'=>'_dx_showcase_product_id','value'=>$id,'type'=>'NUMERIC'],['key'=>'_dx_showcase_release_date','value'=>wp_date('Y-m-d'),'compare'=>'<=','type'=>'DATE']],'meta_key'=>'_dx_showcase_release_date','orderby'=>'meta_value','order'=>'DESC']);if($updates){echo '<section><h2>Changelog</h2>';foreach($updates as $update){$d=dx_showcase_data($update->ID);if(!$d['version']||!$d['release_date']||!in_array($d['change_type'],['added','changed','fixed','security','deprecated','removed'],true))continue;echo '<article><h3>'.esc_html($d['version']).' · '.esc_html(ucfirst($d['change_type'])).'</h3><time datetime="'.esc_attr($d['release_date']).'">'.esc_html($d['release_date']).'</time>'.wp_kses_post(wpautop($update->post_content)).'</article>';}echo '</section>';}}
	echo '<nav class="dx-showcase-links" aria-label="'.esc_attr($product?'Product resources':'Collection resources').'">';if($product){foreach(['privacy_id'=>'Privacy','terms_id'=>'Terms'] as $key=>$label)if($url=dx_showcase_public_link(absint($data[$key])))echo '<a href="'.esc_url($url).'">'.esc_html($label).' ↗</a>';if($data['support_url'])echo '<a href="'.esc_url($data['support_url']).'">Support ↗</a>';if($state==='released'&&$data['download_url'])echo '<a href="'.esc_url($data['download_url']).'">Download ↗</a>';}
	if($url=dx_showcase_public_link(absint($data['service_id']),'service'))echo '<a href="'.esc_url($url).'">Explore the service ↗</a>';echo '</nav></article>';
}
add_filter('dx_discovery_post_types',function($types){return array_merge($types,['dx_product','dx_photo_collection']);});
add_filter('dx_discovery_include_post',function($include,$post){return $include&&$post->post_type!=='dx_product_update';},10,2);
add_shortcode('dx_photography_collections',function(){ob_start();$found=dx_showcase_list('dx_photo_collection');$html=ob_get_clean();return $found?$html:'';});

// Refresh additive rewrite rules once, only in an authorised administration request.
add_action('admin_init', function () {
	if (current_user_can('manage_options') && get_option('dx_showcase_rewrite_version') !== '1') {
		flush_rewrite_rules(false);
		update_option('dx_showcase_rewrite_version', '1', false);
	}
});
