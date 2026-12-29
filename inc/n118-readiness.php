<?php
/** Staged coaching readiness. No live booking or payment endpoint is introduced. */
defined('ABSPATH') || exit;
function dx_n118_feature_defaults() { return ['waitlist'=>true,'enquiries'=>true,'packages'=>false,'booking'=>false,'onboarding'=>false,'payments'=>false,'public_launch'=>false]; }
function dx_n118_feature_available($feature) {
	$defaults=dx_n118_feature_defaults();
	if(!array_key_exists($feature,$defaults))return false;
	$constant='DX_N118_'.strtoupper($feature);
	$enabled=defined($constant)?constant($constant)===true:$defaults[$feature];
	if(in_array($feature,['packages','booking','onboarding','payments'],true))return $enabled&&defined('DX_N118_PUBLIC_LAUNCH')&&DX_N118_PUBLIC_LAUNCH===true;
	return $enabled;
}
function dx_n118_require_feature($feature) { return dx_n118_feature_available($feature)?true:new WP_Error('coaching_unavailable','This coaching feature is not available yet.',['status'=>403]); }
add_action('init',function(){register_post_type('dx_coaching_package',['labels'=>['name'=>'N118 coaching packages','singular_name'=>'Coaching package'],'public'=>dx_n118_feature_available('packages'),'publicly_queryable'=>dx_n118_feature_available('packages'),'show_ui'=>true,'exclude_from_search'=>true,'show_in_rest'=>false,'has_archive'=>false,'rewrite'=>['slug'=>'n118-fitness/coaching','with_front'=>false],'menu_icon'=>'dashicons-heart','supports'=>['title','editor','revisions'],'map_meta_cap'=>true]);});
function dx_n118_package_ready($id) {
	if(get_post_type($id)!=='dx_coaching_package'||get_post_status($id)!=='publish'||get_post_field('post_password',$id))return false;
	$d=dx_showcase_normalize(dx_showcase_data($id),'dx_coaching_package');
	if(is_wp_error($d))return false;
	return !empty($d['structure'])&&(int)$d['duration']>0&&$d['price']!==''&&($d['availability']??'')==='open';
}
add_action('template_redirect',function(){if(!is_singular('dx_coaching_package'))return;if(!dx_n118_feature_available('packages')||!dx_n118_package_ready(get_queried_object_id())){global $wp_query;$wp_query->set_404();status_header(404);nocache_headers();}},1);
add_filter('render_block',function($html,$block){if(($block['blockName']??'')==='mailpoet/subscription-form-block'&&is_page('n118-fitness')&&!dx_n118_feature_available('waitlist'))return '<p>The coaching waitlist is currently closed.</p>';return $html;},30,2);
add_filter('dx_discovery_include_post',function($include,$post){if($post->post_type==='dx_coaching_package')return $include&&dx_n118_feature_available('packages')&&dx_n118_package_ready($post->ID);return $include;},20,2);
add_action('admin_menu',function(){add_submenu_page('edit.php?post_type=dx_coaching_package','N118 readiness','Launch readiness','manage_options','dx-n118-readiness',function(){if(!current_user_can('manage_options'))return;echo '<div class="wrap"><h1>N118 launch readiness</h1><p>These controls preserve the existing waitlist and enquiry routes. Packages, bookings, onboarding and payments require explicit environment configuration and public launch approval.</p><table class="widefat"><thead><tr><th>Feature</th><th>Availability</th></tr></thead><tbody>';foreach(dx_n118_feature_defaults() as $key=>$default)echo '<tr><th>'.esc_html(ucwords(str_replace('_',' ',$key))).'</th><td>'.esc_html(dx_n118_feature_available($key)?'Enabled by configuration':'Disabled').'</td></tr>';echo '</tbody></table><h2>Before launch</h2><ul><li>Approve qualifications, scope, package details, prices and actual availability.</li><li>Review coaching-specific terms, privacy, cancellation and contact arrangements.</li><li>Verify waitlist consent and notification delivery with the existing provider.</li><li>Verify owned client access, appointment conflicts, confirmation, rescheduling and cancellation.</li><li>Verify the existing finance integration in test mode before enabling any payment entry point.</li></ul><p>Package records are preparation only. Booking requests share the private client calendar and require explicit launch and booking flags plus configured availability. Live payment activation remains separate.</p></div>';});});

/** The same configured waitlist form is blocked at both MailPoet entry points. */
function dx_n118_waitlist_form_ids() {
	static $ids;
	if(isset($ids))return $ids;
	$ids=[];
	$walk=function($blocks,$depth=0)use(&$walk,&$ids){if($depth>12)return;foreach($blocks as $block){if(($block['blockName']??'')==='mailpoet/subscription-form-block'&&!empty($block['attrs']['formId']))$ids[]=absint($block['attrs']['formId']);if(!empty($block['innerBlocks']))$walk($block['innerBlocks'],$depth+1);}};
	foreach(['n118-fitness','fitness/n118-fitness'] as $path){$page=get_page_by_path($path);if($page)$walk(parse_blocks($page->post_content));}
	return $ids=array_values(array_unique(array_filter($ids)));
}
function dx_n118_is_waitlist_submission($request,$ids) {
	if(!is_array($request)||!is_array($request['data']??null)||($request['endpoint']??'')!=='subscribers'||($request['mailpoet_method']??$request['method']??'')!=='subscribe')return false;
	$id=$request['data']['form_id']??null;
	return is_scalar($id)&&in_array((int)$id,$ids,true);
}
function dx_n118_guard_waitlist_submission() {
	if(dx_n118_feature_available('waitlist'))return;
	$request=isset($_POST['api_version'])?$_POST:$_REQUEST;
	if(dx_n118_is_waitlist_submission($request,dx_n118_waitlist_form_ids()))wp_send_json_error(['message'=>'The coaching waitlist is currently closed.'],403);
}
add_action('mailpoet_api_setup','dx_n118_guard_waitlist_submission',-100);
add_action('admin_post_mailpoet_subscription_form','dx_n118_guard_waitlist_submission',-100);
add_action('admin_post_nopriv_mailpoet_subscription_form','dx_n118_guard_waitlist_submission',-100);
