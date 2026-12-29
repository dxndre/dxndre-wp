<?php
/** Public comparison validation; no user-keyed caches or dynamic comparison queries. */
defined('ABSPATH') || exit;
function dxgym_validate_compare($value) {
	if(!is_string($value)||strlen($value)>32||!preg_match('/^[1-9]\d{0,8}(?:,[1-9]\d{0,8}){0,2}$/D',$value))return new WP_Error('dx_compare_format','Choose one to three valid gyms.',['status'=>400]);
	$ids=array_map('intval',explode(',',$value));if(count(array_unique($ids))!==count($ids))return new WP_Error('dx_compare_duplicate','Choose each gym only once.',['status'=>400]);
	$known=array_column(dxgym_data()['gyms'],'id');if(array_diff($ids,$known))return new WP_Error('dx_compare_unknown','One of these gyms is not publicly available.',['status'=>400]);
	return $ids;
}
function dxgym_validate_query_shape($query) {
	if(!is_string($query)||strlen($query)>2048)return new WP_Error('dx_query_size','This link is too long.',['status'=>414]);
	$parts=$query===''?[]:explode('&',$query);if(count($parts)>16)return new WP_Error('dx_query_size','Too many query parameters.',['status'=>400]);
	$keys=[];foreach($parts as $part){$raw=explode('=',$part,2)[0];$key=urldecode($raw);if(strlen($key)>64||preg_match('/%(?![a-f0-9]{2})/i',$part)||preg_match('/[\x00-\x1f\x7f\[\]]/',$key)||isset($keys[$key]))return new WP_Error('dx_query_shape','This link contains malformed or repeated parameters.',['status'=>400]);$keys[$key]=true;}
	return true;
}
function dx_security_event($code) {
	// One aggregate counter per ten-minute period; no IPs, queries or credentials.
	$state=get_transient('dx_security_summary');if(!is_array($state))$state=['started'=>time(),'counts'=>[]];
	if(isset($state['counts'][$code]))return;
	if(!isset($state['counts'][$code])){error_log('DX security: '.sanitize_key($code));do_action('dx_security_observation',['code'=>sanitize_key($code),'time'=>gmdate('c')]);}
	$state['counts'][$code]=min(1000000,1+($state['counts'][$code]??0));set_transient('dx_security_summary',$state,600);
}
add_action('template_redirect',static function(){
	if(!dxgym_is_dashboard())return;
	$shape=dxgym_validate_query_shape($_SERVER['QUERY_STRING']??'');
	if(is_wp_error($shape)){$error=$shape;}
	elseif(strlen($_SERVER['QUERY_STRING']??'')>2048||count($_GET)>16){$error=new WP_Error('dx_query_size','This link is too long. Open the Gym League and choose your filters.',['status'=>414]);}
	elseif(array_filter($_GET,'is_array')){$error=new WP_Error('dx_query_nested','This link contains unsupported nested parameters.',['status'=>400]);}
	elseif(array_key_exists('compare',$_GET))$error=dxgym_validate_compare(wp_unslash($_GET['compare']));
	else return;
	if(!is_wp_error($error))return;
	dx_security_event($error->get_error_code());nocache_headers();wp_die(esc_html($error->get_error_message()).' <a href="'.esc_url(home_url('/fitness/gyms/')).'">Open the Gym League</a>','Invalid Gym League link',['response'=>$error->get_error_data()['status']]);
},-100);
// Ordinary WordPress search follows the same allowlist; never search business CPTs.
add_action('pre_get_posts',static function($query){if(is_admin()||!$query->is_main_query()||!$query->is_search())return;$query->set('post_type',dx_discovery_types());$query->set('post_status','publish');$query->set('has_password',false);$query->set('posts_per_page',12);$s=$query->get('s');if(!is_string($s)||strlen($s)>160)$query->set('post__in',[0]);},99);
add_filter('the_posts',static function($posts,$query){if(!is_admin()&&$query->is_search())return array_values(array_filter($posts,'dx_discovery_eligible'));return $posts;},99,2);

// Ownership is never guessed for legacy records whose account has been removed.
add_filter('manage_dxcp_project_posts_columns',static function($columns){$columns['dx_account_integrity']='Account link';return $columns;});
add_action('manage_dxcp_project_posts_custom_column',static function($column,$id){if($column!=='dx_account_integrity'||!current_user_can('manage_options'))return;$uid=(int)get_post_meta($id,'_dxcp_client_id',true);echo esc_html(!$uid?'Unassigned':(get_userdata($uid)?'Linked account present':'Linked account missing — administrator review'));},10,2);
