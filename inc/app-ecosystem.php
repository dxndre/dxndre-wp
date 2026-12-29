<?php
/** Public application identities and scoped launch contexts. No private HTML is cached. */
defined('ABSPATH') || exit;
/** Invalidate only local marketing previews when their image files change. */
function dx_apps_visual_url($url) {
 $path = wp_parse_url($url, PHP_URL_PATH);
 $root = wp_parse_url(get_theme_file_uri('/assets/apps/'), PHP_URL_PATH);
 if (!$path || !str_starts_with($path, $root) || !preg_match('/\.(webp|png)$/i', $path)) return $url;
 $file = get_theme_file_path('/assets/apps/'.substr($path, strlen($root)));
 return is_file($file) ? add_query_arg('v', (string)filemtime($file), $url) : $url;
}
function dx_apps_registry() {
	$defaults = [
		'transit' => ['name'=>'DX. Transit','short_name'=>'Transit','category'=>'Travel','description'=>'Explore London bus routes, maps and the stories along the way.','accent'=>'#ed3845','website'=>'/buses/','headline'=>'London. In your pocket.','features'=>['Route search and detailed dashboards','Live arrivals when connected','Route maps, photos and history']],
		'fitness' => ['name'=>'DX. Fitness','short_name'=>'Fitness','category'=>'Health & fitness','description'=>'Find your next gym with first-hand reviews, transparent rankings and comparisons.','accent'=>'#ddb35f','website'=>'/fitness/gyms/','headline'=>'Find your next gym.','features'=>['Published gym rankings','Finder, maps and amenities','Compare verified reviews']],
	];
	$marketing = get_option('dx_apps_marketing', []);
	$build=is_file(get_theme_file_path('/build/apps.asset.php'))?include get_theme_file_path('/build/apps.asset.php'):['version'=>'development'];
	$premium_build=is_file(get_theme_file_path('/build/apps-premium.asset.php'))?include get_theme_file_path('/build/apps-premium.asset.php'):['version'=>''];
	foreach ($defaults as $slug => &$app) {
		$app += ['slug'=>$slug,'version'=>'1.1.0','build'=>$build['version'].'-'.$premium_build['version'],'status'=>'Beta','scope'=>home_url('/app/'.$slug.'/'),'product'=>home_url('/apps/'.$slug.'/'),'icon'=>get_theme_file_uri('/assets/apps/'.$slug.'/icon-192.png')];
		foreach (['name','short_name','description','headline','category','status','accent','featured_image','privacy','release_notes','updated'] as $field) if (!empty($marketing[$slug][$field]) && is_string($marketing[$slug][$field])) $app[$field] = $marketing[$slug][$field];
		if ($slug === 'fitness') $app['placeholder'] = get_theme_file_uri('/assets/apps/fitness/gym-placeholder-generated.webp');
        if ($slug === 'transit') { $app['placeholder'] = get_theme_file_uri('/assets/apps/transit/bus-placeholder-routemaster-v3.webp'); $app['singleDeckerPlaceholder'] = get_theme_file_uri('/assets/apps/transit/bus-placeholder-enviro200-mmc.webp'); }
		$app += ['featured_image'=>get_theme_file_uri('/assets/apps/'.$slug.'/hero-desktop.webp'),'gallery'=>array_map(static fn($view)=>get_theme_file_uri('/assets/apps/'.$slug.'/screen-'.$view.'.webp'),['search','workspace','saved']),'privacy'=>home_url('/privacy-policy/'),'release_notes'=>'Initial public beta: discovery, local saved items and collections, settings, sharing and scoped offline support.','updated'=>'2026-12-21','platforms'=>['Browser','Desktop','Tablet','Mobile'],'install_support'=>true,'offline_support'=>true,'featured'=>true,'display_order'=>$slug==='transit'?10:20];
		foreach(['features','gallery','platforms'] as $field)if(!empty($marketing[$slug][$field])&&is_array($marketing[$slug][$field])&&($field!=='features'||count($marketing[$slug][$field])>=3))$app[$field]=$marketing[$slug][$field];
        $changes=$slug==='transit'?[
            'Single-decker routes without a supplied photograph use the Enviro200 MMC illustration; supplied route photographs remain first choice.',
            'Refined stop map popups, with clearer live-arrivals buttons and readable hover states.',
            'Route-aware Map and Stories navigation, improved night-route badges and updated bus artwork.'
        ]:[
            'Refined gym discovery and workspace presentation, with clearer navigation between app views.',
            'Improved gallery loading with stable image proportions, gentle loading pulses and decoded-image fades.',
            'Smoother resolution upgrades and refreshed shared app styling.'
        ];
        $app['changelog']=[['version'=>'1.1.0','date'=>'2026-12-28','changes'=>$changes],['version'=>'1.0.0','date'=>'2026-12-21','changes'=>['Initial public beta: discovery, local saved items and collections, settings, sharing and scoped offline support.']]];
        $app['release_notes']=implode("\n",$changes);$app['updated']='2026-12-28';
		$app['featured_image'] = dx_apps_visual_url($app['featured_image']);
		$app['gallery'] = array_map('dx_apps_visual_url', $app['gallery']);
		foreach(['featured','display_order'] as $field)if(isset($marketing[$slug][$field]))$app[$field]=$marketing[$slug][$field];
	}
	unset($app);
	uasort($defaults,static fn($a,$b)=>$a['display_order']<=>$b['display_order']);
	return $defaults;
}
function dx_app_context() {
	static $context;
	if ($context !== null) return $context;
	$path = wp_parse_url(wp_unslash($_SERVER['REQUEST_URI'] ?? ''), PHP_URL_PATH);
	$context = [];
	if (is_string($path) && preg_match('~^/(app|apps)/(transit|fitness)(?:/(.*))?/?$~D', $path, $m)) {
		$context = ['app'=>$m[2],'product'=>$m[1]==='apps','path'=>trim($m[3] ?? '', '/')];
	}
	return $context;
}
function dx_app_current() { $c=dx_app_context(); return $c ? dx_apps_registry()[$c['app']] : null; }
function dx_app_manifest($app) {
	$shortcuts = $app['slug']==='transit' ? ['Search a route'=>'','Nearby routes'=>'nearby/','Saved routes'=>'saved/','Explore map'=>'?pane=map'] : ['Find a gym'=>'','Nearby gyms'=>'nearby/','Gym league table'=>'workspace/#view=league','Compare gyms'=>'workspace/#view=compare'];
	$icons=[];
	foreach ([192,512] as $size) $icons[]=['src'=>get_theme_file_uri('/assets/apps/'.$app['slug'].'/icon-'.$size.'.png'),'sizes'=>$size.'x'.$size,'type'=>'image/png','purpose'=>'any'];
	$icons[]=['src'=>get_theme_file_uri('/assets/apps/'.$app['slug'].'/maskable-512.png'),'sizes'=>'512x512','type'=>'image/png','purpose'=>'maskable'];
	$out=['id'=>$app['scope'],'name'=>$app['name'],'short_name'=>$app['short_name'],'description'=>$app['description'],'start_url'=>$app['scope'],'scope'=>$app['scope'],'display'=>'standalone','display_override'=>['standalone','minimal-ui'],'background_color'=>'#0a1014','theme_color'=>$app['accent'],'icons'=>$icons,'lang'=>'en-GB','dir'=>'ltr','categories'=>[$app['slug']==='transit'?'travel':'health'],'shortcuts'=>[]];
	foreach($shortcuts as $name=>$suffix) $out['shortcuts'][]=['name'=>$name,'url'=>$app['scope'].$suffix,'icons'=>[$icons[0]]];
	return $out;
}
function dx_app_public_dataset($slug) {
	if ($slug==='fitness') {
		$data=dxgym_data();
		return ['schemaVersion'=>1,'items'=>array_values(array_map(static function($gym){return array_intersect_key($gym,array_flip(['id','name','chain','location','overall','rank','scores','band','url','image','lat','lng','dateISO','publishedISO','price','open24','padel']));},$data['gyms'])), 'visits'=>$data['visits']];
	}
	$catalog=get_transient('dxb_catalog_v5'); $routes=function_exists('dxb_public_route_directory')?dxb_public_route_directory():[];
	if(is_wp_error($routes))$routes=[];
	$route_images=[];if(function_exists('dxb_photos'))foreach(dxb_photos() as $photo){$key=strtoupper(trim((string)($photo['route']??'')));if($key&&!isset($route_images[$key])&&!empty($photo['id'])){$image=wp_get_attachment_image_url((int)$photo['id'],'medium_large');if($image)$route_images[$key]=$image;}}
	$items=[];
	foreach(array_slice($routes,0,1500) as $route) {
		$id=strtoupper((string)($route['id']??'')); if(!preg_match('/^[A-Z0-9]{1,6}$/D',$id))continue;
		$profile=is_array($catalog)?($catalog[$id]??[]):[];
		$main=$profile['workings'][0]??[];
		$vehicle=(string)($profile['vehicle']??$main['vehicle']??'');
        $single=(bool)preg_match('/single[ -]?deck|enviro\s?200|streetlite|e200/i',$vehicle);
        $fallback=get_theme_file_uri($single?'/assets/apps/transit/bus-placeholder-enviro200-mmc.webp':'/assets/apps/transit/bus-placeholder-routemaster-v3.webp');
		$items[]=['id'=>$id,'name'=>'Route '.$id,'image'=>$route_images[$id]??$fallback,'isSingleDecker'=>$single,'location'=>$main['destinations']??$profile['listingEndpoints']??'','operators'=>$profile['operators']??[],'vehicleType'=>(string)($profile['vehicle']??$main['vehicle']??''),'allDay'=>(bool)($route['allDay']??false),'url'=>home_url('/buses/routes/'.strtolower($id).'/')];
	}
	return ['schemaVersion'=>1,'items'=>$items];
}
// Resolve virtual documents without changing existing rewrite rules or public URLs.
add_action('template_redirect', function() {
	$c=dx_app_context(); if(!$c)return;
	$app=dx_app_current();
	if(is_wp_error(dxgym_validate_query_shape($_SERVER['QUERY_STRING']??'')) || array_filter($_GET,'is_array') || isset($_GET['compare']) && is_wp_error(dxgym_validate_compare(wp_unslash($_GET['compare']))) || strlen($_SERVER['QUERY_STRING']??'')>2048 || count($_GET)>16){status_header(400);exit('Invalid application parameters.');}
	if(!$c['product'] && in_array($c['path'],['manifest.webmanifest','config.json','dataset.json','sw.js','offline.html'],true)) {
		if(!in_array($_SERVER['REQUEST_METHOD']??'GET',['GET','HEAD'],true)){status_header(405);header('Allow: GET, HEAD');exit;}
		if((string)wp_parse_url($_SERVER['REQUEST_URI']??'',PHP_URL_QUERY)!==''){status_header(400);exit('This resource has no query variants.');}
		status_header(200); header('X-Content-Type-Options: nosniff');
		if($c['path']==='sw.js') {
			header('Content-Type: application/javascript; charset=utf-8'); header('Cache-Control: no-cache'); header('Service-Worker-Allowed: '.wp_parse_url($app['scope'],PHP_URL_PATH));
			echo 'const DX_APP='.wp_json_encode(['slug'=>$app['slug'],'scope'=>$app['scope'],'version'=>$app['version'].'-'.$app['build'],'assets'=>array_merge(dxp_public_font_assets(),!empty($app['placeholder'])?array_values(array_filter([$app['placeholder'],$app['singleDeckerPlaceholder']??''])):[],[get_theme_file_uri('/build/apps.js'),get_theme_file_uri('/build/style-apps.css'),get_theme_file_uri('/build/apps-premium.js'),get_theme_file_uri('/build/style-apps-premium.css'),$app['scope'].'config.json',$app['scope'].'dataset.json',$app['scope'].'offline.html',$app['icon']])]).";\n";
			readfile(get_theme_file_path('/assets/apps/service-worker.js'));exit;
		}
		if($c['path']==='offline.html') {
			header('Content-Type: text/html; charset=utf-8');header('Cache-Control: public, max-age=300');
			echo '<!doctype html><html lang="en-GB"><head><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#0a1014"><title>'.esc_html($app['name']).' — offline</title><link rel="stylesheet" href="'.esc_url(get_theme_file_uri('/build/style-apps.css')).'"><link rel="stylesheet" href="'.esc_url(get_theme_file_uri('/build/style-apps-premium.css')).'"></head><body class="dx-app-document dx-app-premium dx-app--'.esc_attr($app['slug']).'"><main id="dx-app-root" data-app="'.esc_attr($app['slug']).'" data-scope="'.esc_url($app['scope']).'" data-offline="true"><h1>'.esc_html($app['name']).'</h1><p>You are offline. Saved public information will be available when stored on this device.</p><a href="'.esc_url($app['scope']).'">Retry</a></main><script src="'.esc_url(get_theme_file_uri('/build/apps.js')).'" defer></script><script src="'.esc_url(get_theme_file_uri('/build/apps-premium.js')).'" defer></script></body></html>';exit;
		}
		header('Content-Type: application/json; charset=utf-8');header('Cache-Control: public, max-age=300');
		if($c['path']==='manifest.webmanifest') {header('Content-Type: application/manifest+json; charset=utf-8');echo wp_json_encode(dx_app_manifest($app));}
		elseif($c['path']==='dataset.json')echo wp_json_encode(dx_app_public_dataset($c['app']));
		else echo wp_json_encode($app+['publicOrigin'=>home_url('/'),'privacy'=>home_url('/privacy-policy/'),'feedback'=>home_url('/contact/')]);
		exit;
	}
	$valid=$c['product'] ? $c['path']==='' : in_array($c['path'],['','saved','settings','nearby','updates','workspace'],true) || preg_match('~^route/[a-zA-Z0-9]{1,6}$~D',$c['path']);
	if(!$valid){status_header(404);exit('Application view not found.');}
	$GLOBALS['wp_query']->is_404=false; status_header(200);
	if(!$c['product'])nocache_headers();
},0);
add_filter('redirect_canonical',function($redirect){return dx_app_context()?false:$redirect;},1000);
add_filter('template_include',function($template){
	$c=dx_app_context(); if(!$c)return $template;
	if($c['product'])return get_theme_file_path('/templates/apps/product.php');
	if($c['app']==='fitness'&&$c['path']==='workspace') {set_query_var('dx_gym_dashboard',1);return get_theme_file_path('/templates/gym-dashboard.php');}
	if($c['app']==='transit'&&preg_match('~^route/([a-zA-Z0-9]{1,6})$~D',$c['path'],$m)) {
		set_query_var('dxb_route',strtolower($m[1]));
		$valid=dxb_dashboard_validate_route($m[1]);$GLOBALS['dxb_dashboard_error']=is_wp_error($valid)?$valid:null;
		if(is_wp_error($valid))status_header((int)($valid->get_error_data()['status']??503));
		return WP_PLUGIN_DIR.'/dxndre-buses/templates/route-dashboard.php';
	}
	return get_theme_file_path('/templates/apps/launch.php');
},1000);
add_filter('body_class',function($classes){$c=dx_app_context();if($c)$classes[]=$c['product']?'dx-app-product':'dx-app-document';return $classes;},1000);
add_filter('pre_get_document_title',function($title){$a=dx_app_current();return $a?$a['name'].' — DXNDRE':$title;},1000);
add_action('wp_head',function(){
	$c=dx_app_context(); if(!$c)return; $app=dx_app_current();
	if(!$c['product']) {
		echo '<link rel="manifest" href="'.esc_url($app['scope'].'manifest.webmanifest').'"><meta name="theme-color" content="'.esc_attr($app['accent']).'"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="'.esc_attr($app['name']).'"><link rel="apple-touch-icon" href="'.esc_url(get_theme_file_uri('/assets/apps/'.$app['slug'].'/icon-180.png')).'"><meta name="robots" content="noindex,follow">';
	}

	if($c['product'])echo '<script type="application/ld+json">'.wp_json_encode(['@context'=>'https://schema.org','@type'=>'WebApplication','name'=>$app['name'],'url'=>$app['product'],'applicationCategory'=>$app['category'],'operatingSystem'=>'Web','description'=>$app['description']]).'</script>';
},2);
add_action('wp_enqueue_scripts',function(){
	$c=dx_app_context();$legacy=dxgym_is_dashboard()||(function_exists('dxb_is_route_dashboard')&&dxb_is_route_dashboard());
	if(!$c&&!$legacy&&!is_page('apps'))return;
	$asset=is_file(get_theme_file_path('/build/apps.asset.php'))?include get_theme_file_path('/build/apps.asset.php'):['version'=>'1.0.0','dependencies'=>[]];
	if($c&&!$c['product']&&!str_starts_with($c['path'],'route/')&&$c['path']!=='workspace'){wp_dequeue_script('dxndre-theme');wp_dequeue_style('dxndre-theme');remove_action('wp_body_open','dx_public_command_markup');}
	wp_enqueue_script('dx-apps',get_theme_file_uri('/build/apps.js'),$asset['dependencies'],$asset['version'],true);
	wp_enqueue_style('dx-apps',get_theme_file_uri('/build/style-apps.css'),[],$asset['version']);
},100);
add_action('wp_body_open',function(){
	$c=dx_app_context();if(!$c||$c['product'])return;$app=dx_app_current();$skip=$c['path']==='workspace'?'#dxgym-main':(str_starts_with($c['path'],'route/')?'#dxbus-main':'#dx-app-main');
	echo '<div id="dx-app-context" data-app="'.esc_attr($c['app']).'" data-scope="'.esc_url($app['scope']).'" data-path="'.esc_attr($c['path']).'"></div><a class="dx-app-skip" href="'.esc_attr($skip).'">Skip to application</a><header class="dx-app-bar"><a href="'.esc_url($app['scope']).'"><img src="'.esc_url($app['icon']).'" alt="" width="36" height="36">'.esc_html($app['name']).'</a><nav aria-label="Application"><a href="'.esc_url($app['scope']).'">Discover</a><a href="'.esc_url($app['scope'].'saved/').'">Saved</a><a href="'.esc_url($app['scope'].'settings/').'">Settings</a><a data-app-website href="'.esc_url(home_url($app['website'])).'">View on website ↗</a></nav></header><div data-app-network role="status" class="dx-app-network" hidden></div>';
},5);
function dx_apps_marketing_fields(){return ['name'=>'text','short_name'=>'text','description'=>'textarea','headline'=>'text','category'=>'text','status'=>'text','accent'=>'color','featured_image'=>'url','features'=>'lines','gallery'=>'urls','platforms'=>'lines','release_notes'=>'textarea','privacy'=>'url','updated'=>'date','display_order'=>'number','featured'=>'checkbox'];}
add_action('admin_init',function(){register_setting('dx_apps','dx_apps_marketing',['sanitize_callback'=>function($raw){$out=[];if(!is_array($raw))return $out;foreach(['transit','fitness'] as $slug)foreach(dx_apps_marketing_fields() as $field=>$type){$value=$raw[$slug][$field]??'';if($type==='checkbox'){$out[$slug][$field]=!empty($value);continue;}if(!is_string($value))continue;if(in_array($type,['lines','urls'],true)){$out[$slug][$field]=array_values(array_filter(array_map($type==='urls'?'esc_url_raw':'sanitize_text_field',array_slice(preg_split('/\r?\n/',$value),0,12))));}elseif($type==='number')$out[$slug][$field]=min(1000,max(0,(int)$value));elseif($type==='color')$out[$slug][$field]=sanitize_hex_color($value)?:'#9cd9c5';elseif($type==='url')$out[$slug][$field]=esc_url_raw($value);else $out[$slug][$field]=mb_substr(sanitize_textarea_field($value),0,$type==='textarea'?2000:150);}return $out;}]);});
add_action('admin_menu',function(){add_theme_page('Applications','Applications','manage_options','dx-applications',function(){if(!current_user_can('manage_options'))return;echo '<div class="wrap"><h1>Applications</h1><p>Edit public product information below. Runtime identities, slugs, icon exports, launch and product addresses, versions and cache policies are maintained centrally in inc/app-ecosystem.php to keep installed apps stable. Existing product listings remain in Products.</p><form action="options.php" method="post">';settings_fields('dx_apps');foreach(dx_apps_registry() as $slug=>$app){echo '<h2>'.esc_html($app['name']).'</h2><p>Identity: '.esc_html($slug).' · Version '.esc_html($app['version']).' · Launch: '.esc_html($app['scope']).'</p>';foreach(dx_apps_marketing_fields() as $field=>$type){$value=$app[$field]??'';$name='dx_apps_marketing['.$slug.']['.$field.']';echo '<p><label>'.esc_html(ucwords(str_replace('_',' ',$field))).'<br>';if(in_array($type,['textarea','lines','urls'],true)){echo '<textarea class="large-text" rows="3" name="'.esc_attr($name).'">'.esc_textarea(is_array($value)?implode("\n",$value):$value).'</textarea>';}elseif($type==='checkbox'){echo '<input type="checkbox" name="'.esc_attr($name).'" value="1" '.checked((bool)$value,true,false).'>'; }else echo '<input class="regular-text" type="'.esc_attr($type).'" name="'.esc_attr($name).'" value="'.esc_attr($value).'">';echo '</label></p>';}}submit_button();echo '</form></div>';});});



add_action('rest_api_init',function(){register_rest_route('dx-apps/v1','/nearby',['methods'=>'GET','permission_callback'=>'__return_true','callback'=>function($request){
	$lat=$request->get_param('lat');$lng=$request->get_param('lng');
	if(!is_scalar($lat)||!is_scalar($lng)||!is_numeric($lat)||!is_numeric($lng)||(float)$lat<51.2||(float)$lat>51.8||(float)$lng<-.6||(float)$lng>.4)return new WP_Error('location_bounds','Use route search outside the London service area.',['status'=>400]);
	$rate=get_transient('dx_apps_nearby_budget');if((int)$rate>=30)return new WP_Error('nearby_busy','Nearby search is busy. Please try again shortly.',['status'=>429]);set_transient('dx_apps_nearby_budget',1+(int)$rate,60);
	$url='https://api.tfl.gov.uk/StopPoint?stopTypes=NaptanPublicBusCoachTram&lat='.round((float)$lat,3).'&lon='.round((float)$lng,3).'&radius=1000&returnLines=true';
	$response=wp_safe_remote_get($url,['timeout'=>8,'limit_response_size'=>2000000]);if(is_wp_error($response)||wp_remote_retrieve_response_code($response)!==200)return new WP_Error('nearby_unavailable','Public stop information is temporarily unavailable.',['status'=>503]);
	$body=json_decode(wp_remote_retrieve_body($response),true);if(!is_array($body)||!isset($body['stopPoints'])||!is_array($body['stopPoints']))return new WP_Error('nearby_response','Nearby information could not be read. Try manual route search.',['status'=>503]);$available=array_values(array_filter($body['stopPoints'],static fn($stop)=>is_array($stop)&&!empty($stop['lines'])));$stops=[];foreach(array_slice($available,0,20) as $stop)$stops[]=['name'=>sanitize_text_field($stop['commonName']??'Bus stop'),'distance'=>max(0,(float)($stop['distance']??0)),'routes'=>array_values(array_filter(array_map(static fn($line)=>preg_match('/^[a-zA-Z0-9]{1,6}$/D',$line['name']??'')?$line['name']:null,$stop['lines']??[])))];return ['stops'=>$stops];
}]);});
// App entry points share the existing discovery index rather than adding queries per search.
add_filter('dx_public_app_destinations',function($items){return $items;});
function dx_apps_marketplace(){ ?>
<div class="dx-app-marketplace"><header class="dx-apps-hero"><div class="dx-apps-atmosphere" aria-hidden="true" data-slides="<?php
$slides=[];
foreach(['transit','fitness'] as $slug) foreach(glob(get_theme_file_path('/assets/apps/'.$slug.'/*.webp')) ?: [] as $file) {
 $slides[]=dx_apps_visual_url(get_theme_file_uri('/assets/apps/'.$slug.'/'.basename($file)));
}
echo esc_attr(wp_json_encode($slides));
?>"><div class="dx-apps-slides"><img alt="" decoding="async"><img alt="" decoding="async"></div><div class="dx-apps-glows"><?php for($i=0;$i<6;$i++): ?><i></i><?php endfor; ?></div><div class="dx-apps-orbit"></div></div><p class="dx-eyebrow">Independent digital products</p><h1>APPS.</h1><p>Tools and experiences I’ve built for the things I’m interested in.</p><nav class="dx-apps-peek" aria-label="Explore the apps"><?php foreach(dx_apps_registry() as $app): ?><a href="#app-<?php echo esc_attr($app['slug']); ?>" style="--app-accent:<?php echo esc_attr($app['accent']); ?>"><img src="<?php echo esc_url($app['icon']); ?>" width="48" height="48" alt=""><span><small><?php echo esc_html($app['category']); ?></small><strong><?php echo esc_html($app['name']); ?></strong></span><span aria-hidden="true">↓</span></a><?php endforeach; ?></nav></header><?php foreach(dx_apps_registry() as $app): ?><article id="app-<?php echo esc_attr($app['slug']); ?>" tabindex="-1" style="--app-accent:<?php echo esc_attr($app['accent']); ?>"><picture><source media="(max-width:640px)" srcset="<?php echo esc_url(dx_apps_visual_url(get_theme_file_uri('/assets/apps/'.$app['slug'].'/hero-mobile.webp'))); ?>"><img src="<?php echo esc_url($app['featured_image']); ?>" width="1536" height="1024" loading="lazy" alt="<?php echo esc_attr($app['name'].' in everyday use'); ?>"></picture><div><img src="<?php echo esc_url($app['icon']); ?>" width="72" height="72" alt=""><p class="dx-eyebrow"><?php echo esc_html($app['category'].' · '.$app['status']); ?></p><h2><?php echo esc_html($app['name']); ?></h2><p><?php echo esc_html($app['description']); ?></p><div class="dx-product-actions"><a class="dx-cta" href="<?php echo esc_url($app['scope']); ?>">Launch app ↗</a><a class="dx-cta dx-cta--outline" href="<?php echo esc_url($app['product']); ?>">Discover the app ↗</a></div><div class="dx-app-platform-pills" aria-label="Supported platforms"><?php
$platforms=[
 'Browser'=>'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/>',
 'Desktop'=>'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4M7 21h10"/>',
 'Tablet'=>'<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M11 18h2"/>',
 'Mobile'=>'<rect x="7" y="2" width="10" height="20" rx="3"/><path d="M11 18h2"/>',
 'Install where supported'=>'<path d="M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5"/>'
];foreach($platforms as $label=>$paths): ?><span><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><?php echo $paths; ?></svg><?php echo esc_html($label); ?></span><?php endforeach; ?></div></div></article><?php endforeach; ?><section><h2>Choose how you use it.</h2><p>Open either application in a browser, or add it to your device where supported. Public information remains available without installation or an account. Saved items stay on this device; live information requires a connection.</p></section></div>
<?php }
add_action('wp_body_open',function(){
	if(dx_app_context())return;
	$fitness=dxgym_is_dashboard();$transit=function_exists('dxb_is_route_dashboard')&&dxb_is_route_dashboard();
	if(!$fitness&&!$transit)return;$slug=$fitness?'fitness':'transit';$app=dx_apps_registry()[$slug];
	echo '<div id="dx-app-context" data-legacy="true" data-app="'.esc_attr($slug).'" data-scope="'.esc_url($app['scope']).'" data-path="'.esc_attr($fitness?'workspace':'route/'.get_query_var('dxb_route')).'"></div>';
},6);

add_action('init',function(){
 if(!class_exists('WP_Sitemaps_Provider'))return;
 if(!class_exists('DX_Apps_Sitemap')) {
  class DX_Apps_Sitemap extends WP_Sitemaps_Provider {
   public function __construct(){ $this->name='dx-apps'; $this->object_type='dx-apps'; }
   public function get_url_list($page_num,$object_subtype=''){return $page_num===1?array_map(static fn($app)=>['loc'=>$app['product']],array_values(dx_apps_registry())):[];}
   public function get_max_num_pages($object_subtype=''){return 1;}
  }
 }
 wp_register_sitemap_provider('dx-apps',new DX_Apps_Sitemap());
});

require_once __DIR__.'/app-premium.php';

/** Published app identities are the single source for Portfolio product cards. */
function dx_apps_portfolio_cards() {
 ob_start(); ?>
 <section class="dx-portfolio-apps container" aria-labelledby="portfolio-apps-title"><header><div><p class="dx-eyebrow">Independent digital products</p><h2 id="portfolio-apps-title">Apps.</h2></div><a href="<?php echo esc_url(home_url('/apps/')); ?>">Explore all apps <span aria-hidden="true">↗</span></a></header><div class="dx-portfolio-apps__grid">
 <?php foreach (dx_apps_registry() as $app): ?><article style="--app-accent:<?php echo esc_attr($app['accent']); ?>"><a class="dx-portfolio-apps__image" href="<?php echo esc_url($app['product']); ?>"><img src="<?php echo esc_url($app['featured_image']); ?>" width="1536" height="1024" loading="lazy" alt="<?php echo esc_attr($app['name'].' in everyday use'); ?>"></a><div class="dx-portfolio-apps__copy"><p class="dx-eyebrow"><?php echo esc_html($app['category'].' · '.$app['status']); ?></p><h3><img src="<?php echo esc_url($app['icon']); ?>" width="42" height="42" alt=""><?php echo esc_html($app['name']); ?></h3><p><?php echo esc_html($app['description']); ?></p><div><a class="dx-cta dx-cta--outline" href="<?php echo esc_url($app['scope']); ?>">Launch app ↗</a><a href="<?php echo esc_url($app['product']); ?>">Discover the app ↗</a></div></div></article><?php endforeach; ?>
 </div></section>
 <?php return ob_get_clean();
}
