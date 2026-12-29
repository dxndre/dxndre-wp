<?php
/** Future coaching requests share the private portal calendar. Off until launch is authorised. */
defined('ABSPATH') || exit;
function dx_n118_availability($input=null) {
 $input=$input??get_option('dx_n118_availability',[]);$out=[];
 if(!is_array($input))return new WP_Error('availability','Invalid availability.');
 foreach($input as$day=>$windows){
  if(!preg_match('/^[1-7]$/D',(string)$day)||!is_array($windows)||!array_is_list($windows)||count($windows)>4)return new WP_Error('availability','Use up to four windows per weekday.');
  foreach($windows as$window){
   if(!is_array($window)||!array_is_list($window)||count($window)!==2)return new WP_Error('availability','Each window needs a start and end.');
   foreach($window as$time)if(!is_string($time)||!preg_match('/^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/D',$time))return new WP_Error('availability','Use valid 24-hour London times.');
   if($window[0]>=$window[1])return new WP_Error('availability','The end must follow the start.');
   $out[(int)$day][]=$window;
  }
 }
 return $out;
}
function dx_n118_slot($iso,$minutes) {
 if(!is_string($iso)||!preg_match('/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/D',$iso)||!in_array($minutes,[30,45,60,90],true))return new WP_Error('slot','Choose a valid start time with its timezone and a 30, 45, 60 or 90 minute duration.');
 try{$date=new DateTimeImmutable($iso);}catch(Throwable $e){return new WP_Error('slot','Invalid session time.');}
 if($date->format('Y-m-d\TH:i:s')!==substr($iso,0,19))return new WP_Error('slot','Invalid calendar date.');
 $start=$date->getTimestamp();$end=$start+$minutes*60;
 if($start<time()+30*MINUTE_IN_SECONDS||$start>time()+180*DAY_IN_SECONDS)return new WP_Error('slot','Choose a time between 30 minutes and 180 days ahead.');
 $zone=new DateTimeZone('Europe/London');$local=$date->setTimezone($zone);$finish=(new DateTimeImmutable('@'.$end))->setTimezone($zone);
 $availability=dx_n118_availability();if(is_wp_error($availability))return $availability;
 foreach($availability[(int)$local->format('N')]??[]as$window)if($local->format('Y-m-d')===$finish->format('Y-m-d')&&$local->format('H:i')>=$window[0]&&$finish->format('H:i')<=$window[1])return ['start'=>$start,'end'=>$end];
 return new WP_Error('availability','That time is outside the coach’s configured availability.');
}
function dx_n118_calendar_lock($callback) {
 global $wpdb;$key='dx_n118_calendar_'.substr(hash('sha256',home_url()),0,24);
 if((int)$wpdb->get_var($wpdb->prepare('SELECT GET_LOCK(%s,2)',$key))!==1)return new WP_Error('calendar_busy','The calendar is busy. Retry shortly.');
 try{return $callback();}finally{$wpdb->get_var($wpdb->prepare('SELECT RELEASE_LOCK(%s)',$key));}
}
function dx_n118_slot_conflict($slot,$exclude=0) {
 global $wpdb;
 // Internal conflict checks must see every client's private session without exposing it.
 $ids=$wpdb->get_col("SELECT ID FROM {$wpdb->posts} WHERE post_type='dxcp_session' AND post_status IN ('private','publish','draft','pending') ORDER BY ID LIMIT 2001");
 if($wpdb->last_error)return new WP_Error('calendar_storage','The calendar is temporarily unavailable.');
 if(count($ids)>2000)return new WP_Error('calendar_budget','The calendar needs an administrative review.');
 foreach($ids as$id){if((int)$id===(int)$exclude||in_array(get_post_meta($id,'_dxcp_status',true),['cancelled','completed'],true)||get_post_meta($id,'_dxcp_demo',true))continue;
  $a=dxcp_calendar_session_time($id);$b=dxcp_calendar_session_time($id,'end');
  if($a&&$b&&$slot['start']<$b&&$slot['end']>$a)return new WP_Error('calendar_conflict','That time overlaps another session or pending request.');
 }
 return false;
}
function dx_n118_request_session($project_id,$iso,$minutes,$request_key) {
 $gate=dx_n118_require_feature('booking');if(is_wp_error($gate))return $gate;
 $project=dxcp_calendar_project($project_id);
 if(!$project||!is_user_logged_in())return new WP_Error('forbidden','This coaching space is unavailable.');
 if(!is_string($request_key)||!preg_match('/^[a-f0-9-]{32,80}$/Di',$request_key))return new WP_Error('request_key','Reopen the request form.');
 $slot=dx_n118_slot($iso,$minutes);if(is_wp_error($slot))return $slot;
 $key=hash_hmac('sha256',get_current_user_id().'|'.$request_key,wp_salt('auth'));
 return dx_n118_calendar_lock(function()use($project_id,$slot,$key){
  $existing=get_posts(['post_type'=>'dxcp_session','post_status'=>'private','posts_per_page'=>1,'fields'=>'ids','meta_key'=>'_dx_n118_request_key','meta_value'=>$key]);
  if($existing){$id=(int)$existing[0];return (int)get_post_meta($id,'_dxcp_project_id',true)===(int)$project_id&&dxcp_calendar_session_time($id)===$slot['start']&&dxcp_calendar_session_time($id,'end')===$slot['end']?$id:new WP_Error('request_conflict','This request key already represents another session.');}
  $pending=get_posts(['post_type'=>'dxcp_session','post_status'=>'private','posts_per_page'=>4,'fields'=>'ids','meta_query'=>[['key'=>'_dxcp_project_id','value'=>absint($project_id)],['key'=>'_dxcp_status','value'=>'pending'],['key'=>'_dx_n118_managed','value'=>'1']]]);
  if(count($pending)>=3)return new WP_Error('request_limit','Review your existing pending requests before adding another.');
  $conflict=dx_n118_slot_conflict($slot);if($conflict)return $conflict;
  $zone=new DateTimeZone('Europe/London');
  global $wpdb;$wpdb->query('START TRANSACTION');
  $id=wp_insert_post(['post_type'=>'dxcp_session','post_status'=>'private','post_author'=>get_current_user_id(),'post_title'=>'Coaching session request','meta_input'=>['_dxcp_project_id'=>absint($project_id),'_dxcp_start'=>wp_date('Y-m-d\TH:i',$slot['start'],$zone),'_dxcp_end'=>wp_date('Y-m-d\TH:i',$slot['end'],$zone),'_dxcp_start_utc'=>gmdate('Y-m-d\TH:i:s\Z',$slot['start']),'_dxcp_end_utc'=>gmdate('Y-m-d\TH:i:s\Z',$slot['end']),'_dxcp_status'=>'pending','_dx_n118_managed'=>1,'_dx_n118_version'=>1,'_dx_n118_request_key'=>$key]],true);
  if(is_wp_error($id)){$wpdb->query('ROLLBACK');return $id;}
  if(get_post_status($id)!=='private'||(int)get_post_meta($id,'_dxcp_project_id',true)!==(int)$project_id||get_post_meta($id,'_dxcp_status',true)!=='pending'||get_post_meta($id,'_dx_n118_request_key',true)!==$key||dxcp_calendar_session_time($id)!==$slot['start']||dxcp_calendar_session_time($id,'end')!==$slot['end']){$wpdb->query('ROLLBACK');clean_post_cache($id);return new WP_Error('calendar_storage','The session request could not be saved.');}
  if(function_exists('dxbs_fin_audit')&&!dxbs_fin_audit('coaching_session_requested','project',$project_id,['version'=>1])){$wpdb->query('ROLLBACK');clean_post_cache($id);return new WP_Error('calendar_storage','The request could not be audited.');}
  $wpdb->query('COMMIT');return (int)$id;
 });
}
function dx_n118_update_session($id,$version,$status,$iso='',$minutes=60) {
 $gate=dx_n118_require_feature('booking');if(is_wp_error($gate))return $gate;
 if(!is_user_logged_in()||get_post_type($id)!=='dxcp_session'||!get_post_meta($id,'_dx_n118_managed',true)||!dxcp_calendar_project(get_post_meta($id,'_dxcp_project_id',true)))return new WP_Error('forbidden','This session is unavailable.');
 $owner=dxcp_is_site_owner();
 if(!in_array($status,$owner?['pending','scheduled','cancelled']:['pending','cancelled'],true))return new WP_Error('forbidden','Only the coach can confirm a session.');
 return dx_n118_calendar_lock(function()use($id,$version,$status,$iso,$minutes){
  if((int)get_post_meta($id,'_dx_n118_version',true)!==(int)$version)return new WP_Error('stale','Refresh the session before changing it.');
  $slot=$iso!==''?dx_n118_slot($iso,$minutes):['start'=>dxcp_calendar_session_time($id),'end'=>dxcp_calendar_session_time($id,'end')];
  if(is_wp_error($slot))return $slot;
  if($status!=='cancelled'){if(!$iso){$slot=dx_n118_slot(gmdate('Y-m-d\TH:i:s\Z',$slot['start']),(int)(($slot['end']-$slot['start'])/60));if(is_wp_error($slot))return $slot;}$conflict=dx_n118_slot_conflict($slot,$id);if($conflict)return $conflict;}
  global $wpdb;$wpdb->query('START TRANSACTION');
  $zone=new DateTimeZone('Europe/London');
  foreach(['_dxcp_start'=>wp_date('Y-m-d\TH:i',$slot['start'],$zone),'_dxcp_end'=>wp_date('Y-m-d\TH:i',$slot['end'],$zone),'_dxcp_start_utc'=>gmdate('Y-m-d\TH:i:s\Z',$slot['start']),'_dxcp_end_utc'=>gmdate('Y-m-d\TH:i:s\Z',$slot['end']),'_dxcp_status'=>$status,'_dx_n118_version'=>(int)$version+1]as$key=>$value){update_post_meta($id,$key,$value);if((string)get_post_meta($id,$key,true)!==(string)$value){$wpdb->query('ROLLBACK');wp_cache_delete($id,'post_meta');return new WP_Error('calendar_storage','The session could not be saved.');}}
  if(function_exists('dxbs_fin_audit')&&!dxbs_fin_audit('coaching_session_changed','project',get_post_meta($id,'_dxcp_project_id',true),['version'=>(int)$version+1])){$wpdb->query('ROLLBACK');wp_cache_delete($id,'post_meta');return new WP_Error('calendar_storage','The change could not be audited.');}
  $wpdb->query('COMMIT');return (int)$id;
 });
}
add_action('rest_api_init',function(){
 $permission=function(){if(!dx_n118_feature_available('booking'))return new WP_Error('coaching_unavailable','Booking is not available.',['status'=>403]);return is_user_logged_in()?true:new WP_Error('forbidden','Sign in to your coaching space.',['status'=>401]);};
 register_rest_route('dx-n118/v1','/requests',['methods'=>'POST','permission_callback'=>$permission,'callback'=>function($r){$result=dx_n118_request_session(absint($r['project_id']),$r['start'],absint($r['duration']),$r['request_key']);return is_wp_error($result)?new WP_Error($result->get_error_code(),$result->get_error_message(),['status'=>409]):new WP_REST_Response(['id'=>$result,'status'=>'pending'],201);}]);
 register_rest_route('dx-n118/v1','/requests/(?P<id>\d+)',['methods'=>'POST','permission_callback'=>$permission,'callback'=>function($r){$result=dx_n118_update_session(absint($r['id']),absint($r['version']),$r['status'],$r['start']??'',absint($r['duration']??60));return is_wp_error($result)?new WP_Error($result->get_error_code(),$result->get_error_message(),['status'=>409]):new WP_REST_Response(['id'=>$result],200);}]);
});

function dx_n118_booking_form($project_id) {
 if(!dx_n118_feature_available('booking')||!dxcp_calendar_project($project_id))return;
 $availability=dx_n118_availability();
 echo '<article class="dxcp-card"><h2>Request a coaching session</h2><p>Times are shown in Europe/London, including daylight saving. Requests require the coach’s confirmation.</p>';
 if(!$availability||is_wp_error($availability)){echo '<p>No appointment availability has been published.</p></article>';return;}
 $notice=get_transient('dx_n118_notice_'.get_current_user_id());if($notice){delete_transient('dx_n118_notice_'.get_current_user_id());echo '<p role="status">'.esc_html($notice).'</p>';}
 echo '<details><summary>View configured availability</summary><ul>';
 foreach($availability as$day=>$windows)foreach($windows as$window)echo '<li>'.esc_html(['','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][$day].' '.$window[0].'–'.$window[1]).'</li>';
 echo '</ul></details>';
 dx_n118_session_form($project_id);
 foreach(dxcp_calendar_sessions($project_id)as$session){if(!get_post_meta($session->ID,'_dx_n118_managed',true)||get_post_meta($session->ID,'_dxcp_status',true)==='cancelled')continue;echo '<h3>'.esc_html(wp_date('j F Y · H:i',dxcp_calendar_session_time($session),new DateTimeZone('Europe/London'))).'</h3>';dx_n118_session_form($project_id,$session->ID);}
 echo '</article>';
}
function dx_n118_session_form($project_id,$id=0) {
 $current_duration=$id?(int)((dxcp_calendar_session_time($id,'end')-dxcp_calendar_session_time($id))/60):60;
 $start=$id?wp_date('Y-m-d\TH:i',dxcp_calendar_session_time($id),new DateTimeZone('Europe/London')):'';
 echo '<form class="dxcp-form" method="post" action="'.esc_url(admin_url('admin-post.php')).'">';wp_nonce_field('dx_n118_session');
 foreach(['action'=>'dx_n118_session','project_id'=>$project_id,'session_id'=>$id,'version'=>$id?get_post_meta($id,'_dx_n118_version',true):0,'request_key'=>wp_generate_uuid4()]as$key=>$value)echo '<input type="hidden" name="'.esc_attr($key).'" value="'.esc_attr($value).'">';
 echo '<label class="dxcp-field"><span>Start time (Europe/London)</span><input type="datetime-local" name="start" value="'.esc_attr($start).'" required></label><label class="dxcp-field"><span>Duration</span><select name="duration">';foreach([30,45,60,90]as$duration)echo '<option value="'.$duration.'"'.selected($duration,$current_duration,false).'>'.$duration.' minutes</option>';echo '</select></label>';
 if($id&&dxcp_is_site_owner())echo '<button class="dxcp-btn" name="operation" value="scheduled">Confirm session</button> ';
 echo '<button class="dxcp-btn dxcp-btn--small" name="operation" value="pending">'.($id?'Request rescheduling':'Send request').'</button> ';
 if($id)echo '<button class="dxcp-btn dxcp-btn--small" name="operation" value="cancelled" formnovalidate>Cancel session</button>';
 echo '</form>';
}
add_action('admin_post_dx_n118_session',function(){
 nocache_headers();if(($_SERVER['REQUEST_METHOD']??'')!=='POST'||!is_user_logged_in()||!dx_n118_feature_available('booking'))wp_die('Booking is unavailable.','Unavailable',['response'=>403]);check_admin_referer('dx_n118_session');
 $project=absint($_POST['project_id']??0);$id=absint($_POST['session_id']??0);
 if(!dxcp_calendar_project($project)||($id&&(int)get_post_meta($id,'_dxcp_project_id',true)!==$project))wp_die('Session unavailable.','Permission denied',['response'=>403]);
 $raw=is_string($_POST['start']??null)?wp_unslash($_POST['start']):'';$iso='';
 if($raw!==''){$date=DateTimeImmutable::createFromFormat('!Y-m-d\TH:i',$raw,new DateTimeZone('Europe/London'));if($date&&$date->format('Y-m-d\TH:i')===$raw)$iso=$date->format('c');}
 $operation=sanitize_key($_POST['operation']??'pending');
 $result=$id?dx_n118_update_session($id,absint($_POST['version']??0),$operation,$iso,absint($_POST['duration']??0)):dx_n118_request_session($project,$iso,absint($_POST['duration']??0),is_string($_POST['request_key']??null)?wp_unslash($_POST['request_key']):'');
 set_transient('dx_n118_notice_'.get_current_user_id(),is_wp_error($result)?$result->get_error_message():($operation==='scheduled'?'Session confirmed.':($operation==='cancelled'?'Session cancelled.':'Request received for coach review.')),60);
 wp_safe_redirect(dxcp_portal_url('sessions',$project));exit;
});
add_action('admin_menu',function(){if(!dxcp_is_site_owner())return;add_submenu_page('edit.php?post_type=dx_coaching_package','Coaching availability','Availability','manage_options','dx-n118-availability',function(){
 if(!dxcp_is_site_owner())return;$message='';
 if(($_SERVER['REQUEST_METHOD']??'')==='POST'){check_admin_referer('dx_n118_availability');$input=[];foreach(range(1,7)as$day){$a=$_POST['start'][$day]??'';$b=$_POST['end'][$day]??'';if($a!==''||$b!=='')$input[$day]=[[$a,$b]];}$normal=dx_n118_availability($input);if(is_wp_error($normal))$message=$normal->get_error_message();else{update_option('dx_n118_availability',$normal,false);$message='Availability saved. This does not enable booking or launch coaching.';}}
 $windows=dx_n118_availability();echo '<div class="wrap"><h1>Coaching availability</h1><p>Prepare real availability in Europe/London. Leave a day empty when unavailable. The booking and public launch feature flags remain separate and disabled by default.</p><p role="status">'.esc_html($message).'</p><form method="post">';wp_nonce_field('dx_n118_availability');echo '<table class="widefat"><thead><tr><th>Day</th><th>From</th><th>Until</th></tr></thead><tbody>';
 foreach(['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']as$index=>$label){$day=$index+1;echo '<tr><th>'.esc_html($label).'</th><td><input aria-label="'.esc_attr($label.' from').'" type="time" name="start['.$day.']" value="'.esc_attr($windows[$day][0][0]??'').'"></td><td><input aria-label="'.esc_attr($label.' until').'" type="time" name="end['.$day.']" value="'.esc_attr($windows[$day][0][1]??'').'"></td></tr>';}
 echo '</tbody></table><p><button class="button button-primary">Save preparation availability</button></p></form></div>';
});});

/** Existing manual/calendar import paths use the same coach-wide conflict boundary. */
function dx_n118_save_calendar_entry($id,$start,$end,$status,$location,$url) {
 if(!dxcp_is_site_owner())return new WP_Error('forbidden','Only the coach can record agreed session times.');
 return dx_n118_calendar_lock(function()use($id,$start,$end,$status,$location,$url){
  $slot=['start'=>dxcp_session_timestamp($start),'end'=>dxcp_session_timestamp($end)];
  if($status==='scheduled'){$conflict=dx_n118_slot_conflict($slot,$id);if($conflict)return $conflict;}
  if(get_post_meta($id,'_dx_n118_managed',true)&&!dx_n118_feature_available('booking'))return new WP_Error('coaching_unavailable','Booking requests cannot be confirmed while the booking feature is disabled.');
  foreach(['_dxcp_start'=>$start,'_dxcp_end'=>$end,'_dxcp_start_utc'=>gmdate('Y-m-d\TH:i:s\Z',$slot['start']),'_dxcp_end_utc'=>gmdate('Y-m-d\TH:i:s\Z',$slot['end']),'_dxcp_location'=>$location,'_dxcp_join_url'=>$url,'_dxcp_status'=>$status]as$key=>$value)update_post_meta($id,$key,$value);
  if(get_post_meta($id,'_dx_n118_managed',true))update_post_meta($id,'_dx_n118_version',(int)get_post_meta($id,'_dx_n118_version',true)+1);
  return true;
 });
}
