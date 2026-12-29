<?php
/** Shared, bounded public destinations for Command, sitemap and site search. */
defined('ABSPATH') || exit;
function dx_discovery_types() {
	return array_values(array_filter(apply_filters('dx_discovery_post_types', ['page','post','project','service','gym-review','bus-diary-entry','dx_bus_article','dx_bus_poll','concept']), 'is_post_type_viewable'));
}
function dx_discovery_eligible($post) {
	if (!$post instanceof WP_Post || $post->post_status !== 'publish' || $post->post_password !== '' || !in_array($post->post_type,dx_discovery_types(),true)) return false;
	$excluded=array_merge(function_exists('dx_seo_private_slugs')?dx_seo_private_slugs():[], ['logout','recruiter-room','demo','test','thank-you']);
	foreach (array_merge([$post->ID],get_post_ancestors($post)) as $id) {
		$node=get_post($id);
		if (!$node || $node->post_password || $node->post_status !== 'publish' || in_array($node->post_name,$excluded,true)) return false;
		if (get_post_meta($id,'_dx_discovery_exclude',true) || get_post_meta($id,'_yoast_wpseo_meta-robots-noindex',true)==='1' || get_post_meta($id,'_seopress_robots_index',true)==='yes' || in_array('noindex',(array)get_post_meta($id,'rank_math_robots',true),true)) return false;
		if (preg_match('/(?:dashboard|login|signup|forgot-password|ticket|recruiter)/',get_page_template_slug($id))) return false;
	}
	return (bool)apply_filters('dx_discovery_include_post',true,$post);
}
function dx_discovery_invalidate() { delete_transient('dx_public_discovery_v1'); }
foreach (['save_post','deleted_post','trashed_post','untrashed_post','set_object_terms','updated_post_meta','added_post_meta','deleted_post_meta','update_option_home','update_option_permalink_structure','switch_theme','dx_data_engine_generated'] as $hook) add_action($hook,'dx_discovery_invalidate',99,0);
function dx_discovery_group($post) {
	if ($post->post_type==='page') {
		$path=wp_parse_url(get_permalink($post),PHP_URL_PATH);
		if (preg_match('~/fitness(?:/|$)|/n118-fitness/~',$path)) return 'Fitness';
		if (preg_match('~/buses(?:/|$)~',$path)) return 'Buses';
		if (strpos($path,'photography')!==false) return 'Photography';
		if (strpos($path,'apps')!==false) return 'Apps and digital products';
		if (get_page_template_slug($post)==='page-legal.php') return 'Legal and information';
		if (preg_match('~/(portfolio|services|pricing-calculator|start-a-project|book-a-call)/~',$path)) return 'Portfolio and professional services';
		return 'General';
	}
	return ['gym-review'=>'Fitness','bus-diary-entry'=>'Buses','dx_bus_article'=>'Buses','dx_bus_poll'=>'Buses','project'=>'Portfolio and professional services','service'=>'Portfolio and professional services','concept'=>'Apps and digital products','dx_product'=>'Apps and digital products','dx_photo_collection'=>'Photography'][$post->post_type] ?? 'Published articles';
}
function dx_public_destinations() {
	$cached=get_transient('dx_public_discovery_v1'); if(is_array($cached)) return $cached;
	// One lock and one reusable index: user input never forms a cache key.
	$lock=(int)get_option('dx_discovery_build_lock',0);
	if($lock && $lock<time()-30)delete_option('dx_discovery_build_lock');
	if(!add_option('dx_discovery_build_lock',time(),'','no'))return [];
	try {
		$posts=get_posts(['post_type'=>dx_discovery_types(),'post_status'=>'publish','has_password'=>false,'numberposts'=>3001,'orderby'=>'title','order'=>'ASC','suppress_filters'=>false]);
		if(count($posts)>3000){error_log('DX discovery: content budget exceeded; rebuild policy required.');return [];}
		update_meta_cache('post',wp_list_pluck($posts,'ID')); update_object_term_cache(wp_list_pluck($posts,'ID'),dx_discovery_types());
		$items=[]; $gyms=function_exists('dxgym_data')?array_column(dxgym_data()['gyms'],null,'id'):[];
		foreach($posts as $post){
			if(!dx_discovery_eligible($post))continue;
			$type=get_post_type_object($post->post_type);$url=get_permalink($post);$terms=wp_get_object_terms($post->ID,get_object_taxonomies($post->post_type),['fields'=>'names']);
			$tags=is_wp_error($terms)?[]:$terms;$tags[]=(string)get_post_meta($post->ID,'_dx_search_aliases',true);
			$description=wp_trim_words(wp_strip_all_tags(strip_shortcodes($post->post_excerpt)),24);
			if($post->post_type==='project' && function_exists('dxndre_portfolio_project_data')){$project=dxndre_portfolio_project_data($post);$tags=array_merge($tags,[$project['context_label']],$project['types']);}
			if(isset($gyms[$post->ID])){$g=$gyms[$post->ID];$description=implode(' · ',array_filter([$g['chain'],$g['location'],is_numeric($g['overall'])?$g['overall'].' / 100':'Not assessed']));$tags[]=$g['chain'];}
			$items[$url]=['id'=>$post->ID,'parent'=>(int)$post->post_parent,'title'=>html_entity_decode(wp_strip_all_tags(get_the_title($post)),ENT_QUOTES,'UTF-8'),'url'=>$url,'type'=>$post->post_type==='page'?'Navigate':$type->labels->singular_name,'group'=>dx_discovery_group($post),'tags'=>implode(' · ',array_filter($tags)),'description'=>$description,'image'=>get_the_post_thumbnail_url($post,'medium') ?: '', 'project'=>$post->post_type==='project'];
		}
		if(function_exists('dxgym_url'))$items[dxgym_url()]=['title'=>'The Gym League','url'=>dxgym_url(),'type'=>'Navigate','group'=>'Fitness','tags'=>'gym fitness league reviews compare map finder','description'=>'Discover gyms, compare scores and find your match.'];
		// Consume the existing cached route directory; never fetch external data during page rendering.
		$catalog=get_transient('dxb_catalog_v5');
		$live=get_transient('dxb_'.md5('/Line/Mode/bus'));
		if(is_array($live)&&count($live)<=1500){$snapshot=array_map(static fn($route)=>array_intersect_key($route,array_flip(['id','name'])),$live);update_option('dx_discovery_routes',$snapshot,false);}else $live=get_option('dx_discovery_routes',[]);
		if(is_array($live)){if(!is_array($catalog))$catalog=[];foreach($live as $route)if(isset($route['id']))$catalog[strtoupper($route['id'])]=['id'=>$route['id']]+($catalog[strtoupper($route['id'])]??[]);}
		if(is_array($catalog))foreach(array_slice($catalog,0,1500,true) as $key=>$route){$number=strtoupper((string)($route['id']??$route['route']??$key));if(!preg_match('/^[A-Z]{0,3}\d{1,3}$/D',$number))continue;$url=home_url('/buses/routes/'.strtolower($number).'/');$items[$url]=['title'=>'Route '.$number,'url'=>$url,'type'=>'Bus route','group'=>'Bus routes','tags'=>$number.' bus london tfl','description'=>wp_strip_all_tags((string)($route['endpoints']??$route['description']??''))];}
		foreach(function_exists('dx_apps_registry')?dx_apps_registry():[] as $app){foreach(['Launch app'=>$app['scope'],'Discover app'=>$app['product'],'Saved items'=>$app['scope'].'saved/','Install app'=>$app['scope'].'?install=1'] as $label=>$url)$items[$url]=['title'=>$label.' — '.$app['name'],'url'=>$url,'type'=>'Navigate','group'=>'Apps','tags'=>'app install transit fitness saved','description'=>$app['description']];}
		$items=array_values($items);set_transient('dx_public_discovery_v1',$items,10*MINUTE_IN_SECONDS);return $items;
	} finally {delete_option('dx_discovery_build_lock');}
}
function dx_sitemap_link_tree($items) {
	$ids=array_filter(array_column($items,'id'));$children=[];
	foreach($items as $item){$parent=in_array($item['parent']??0,$ids,true)?$item['parent']:0;$children[$parent][]=$item;}
	$render=static function($parent,$depth=0)use(&$render,$children){if($depth>12 || empty($children[$parent]))return '';$html='<ul>';foreach($children[$parent] as $item){$html.='<li><a href="'.esc_url($item['url']).'">'.esc_html($item['title']).'</a>';if(!empty($item['id']))$html.=$render($item['id'],$depth+1);$html.='</li>';}return $html.'</ul>';};
	return $render(0);
}
function dx_render_sitemap() {
	$destinations=dx_public_destinations();if(!$destinations)return '<p>The directory is being refreshed. Please return shortly. You can continue exploring through the site menu.</p>';
	$groups=[];foreach($destinations as $item)$groups[$item['group']][]=$item;
	ob_start();echo '<p>'.esc_html(count(dx_public_destinations())).' public destinations · '.esc_html(count($groups)).' sections</p><nav class="dx-sitemap-jump" aria-label="Sitemap sections">';
	foreach($groups as $name=>$items)echo '<a href="#sitemap-'.esc_attr(sanitize_title($name)).'">'.esc_html($name).'</a> ';
	echo '</nav><div class="dx-sitemap">';
	foreach($groups as $name=>$items){echo '<section id="sitemap-'.esc_attr(sanitize_title($name)).'"><h2>'.esc_html($name).'</h2>';if(count($items)>25)echo '<details><summary>Browse '.esc_html(count($items)).' destinations</summary>';
		usort($items,static fn($a,$b)=>strnatcasecmp($a['title'],$b['title']));echo dx_sitemap_link_tree($items);if(count($items)>25)echo '</details>';echo '</section>';
	}echo '</div>';return ob_get_clean();
}
add_shortcode('dx_sitemap','dx_render_sitemap');
add_filter('wp_nav_menu_items',static function($items,$args){if(($args->theme_location??'')==='footer_legal')$items.='<li class="menu-item"><a href="'.esc_url(home_url('/sitemap/')).'">Sitemap</a></li>';return $items;},40,2);
add_filter('manage_gym-review_posts_columns',static function($columns){$columns['dx_completeness']='Data completeness';return $columns;});
add_action('manage_gym-review_posts_custom_column',static function($column,$id){if($column!=='dx_completeness')return;$missing=[];foreach(['gym_location'=>'Location','visited_date'=>'Visit date','google_maps_url'=>'Map link','gym_price_category'=>'Membership category'] as $key=>$label)if(!get_post_meta($id,$key,true))$missing[]=$label;$coords=dx_gym_map_coordinates(get_field('google_maps_url',$id));if(!is_numeric($coords['lat'])||!is_numeric($coords['lng']))$missing[]='Coordinates';if(!get_post_thumbnail_id($id))$missing[]='Image';echo esc_html($missing?implode(', ',array_unique($missing)).' needs review':'Core data present');},10,2);

add_action('add_meta_boxes',static function(){foreach(dx_discovery_types() as $type)add_meta_box('dx-public-discovery','Public discovery',static function($post){wp_nonce_field('dx_discovery_save','dx_discovery_nonce');echo '<p><label><input type="checkbox" name="dx_discovery_exclude" value="1" '.checked(get_post_meta($post->ID,'_dx_discovery_exclude',true),'1',false).'> Exclude from the HTML sitemap and DX. Command</label></p><p><label>Search aliases<br><input type="text" name="dx_search_aliases" maxlength="240" class="widefat" value="'.esc_attr(get_post_meta($post->ID,'_dx_search_aliases',true)).'"></label></p><p>Public discovery only lists published, unprotected content. Exclusion does not make an otherwise public URL private.</p>';},$type,'side');});
add_action('save_post',static function($id){if(wp_is_post_revision($id)||!isset($_POST['dx_discovery_nonce'])||!is_string($_POST['dx_discovery_nonce'])||!wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['dx_discovery_nonce'])),'dx_discovery_save')||!current_user_can('edit_post',$id))return;update_post_meta($id,'_dx_discovery_exclude',isset($_POST['dx_discovery_exclude'])?'1':'');$aliases=$_POST['dx_search_aliases']??'';if(is_string($aliases))update_post_meta($id,'_dx_search_aliases',substr(sanitize_text_field(wp_unslash($aliases)),0,240));},90);

/** Lightweight related navigation uses the same public directory, without separate content lists. */
function dx_discovery_section_links($groups) {
	$items=array_filter(dx_public_destinations(),static fn($item)=>$item['type']==='Navigate' && in_array($item['group'],$groups,true));
	if(!$items)return '';
	// Prefer the top-level page when the same public label also names a service.
	usort($items,static fn($a,$b)=>(substr_count(wp_parse_url($a['url'],PHP_URL_PATH),'/')<=>substr_count(wp_parse_url($b['url'],PHP_URL_PATH),'/')) ?: strnatcasecmp($a['title'],$b['title']));
	$seen=[];$links=[];foreach($items as $item){$label=strtolower(trim($item['title']));if(isset($seen[$label]))continue;$seen[$label]=true;$links[]=$item;}
	$html='<nav class="dx-section-destinations" aria-label="Explore related sections"><span class="dx-section-destinations__label">Or explore directly</span><div>';foreach(array_slice($links,0,12) as $item)$html.='<a href="'.esc_url($item['url']).'">'.esc_html($item['title']).'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg></a>';return $html.'</div></nav>';

}
add_shortcode('dx_discover_sections',static function(){return dx_discovery_section_links(['Fitness','Buses','Photography','Apps and digital products']);});

add_action('init',static function(){if(!wp_next_scheduled('dx_discovery_refresh_routes'))wp_schedule_event(time()+300,'daily','dx_discovery_refresh_routes');});
add_action('dx_discovery_refresh_routes',static function(){if(!function_exists('dxb_route_index'))return;$routes=dxb_route_index();if(is_array($routes)&&count($routes)<=1500){update_option('dx_discovery_routes',$routes,false);dx_discovery_invalidate();}});
