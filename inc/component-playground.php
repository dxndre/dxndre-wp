<?php
/** Authenticated production-component reference, with synthetic examples only. */
defined('ABSPATH') || exit;
function dx_component_playground_request() { return isset($_GET['dx_components']); }
add_action('template_redirect',function(){if(!dx_component_playground_request())return;nocache_headers();header('Cache-Control: private, no-store, max-age=0');header('X-Robots-Tag: noindex, nofollow, noarchive');header('Referrer-Policy: no-referrer');if(!current_user_can('manage_options'))wp_die('This reference is available to site administrators.','Permission denied',['response'=>403]);},0);
add_filter('template_include',function($template){return dx_component_playground_request()&&current_user_can('manage_options')?get_theme_file_path('/template-component-playground.php'):$template;},99);
add_filter('body_class',function($classes){if(dx_component_playground_request()&&current_user_can('manage_options'))$classes[]='dxcp-page';return $classes;});
add_action('admin_menu',function(){add_theme_page('Component reference','Component reference','manage_options','dx-component-reference',function(){if(!current_user_can('manage_options'))return;echo '<div class="wrap"><h1>Component reference</h1><p>Inspect production components using clearly marked synthetic examples, in light and dark themes and at different layout widths.</p><p><a class="button button-primary" href="'.esc_url(home_url('/?dx_components=1')).'">Open component reference</a></p></div>';});});
add_action('wp_enqueue_scripts',function(){if(dx_component_playground_request()&&current_user_can('manage_options'))wp_enqueue_script('dx-component-playground',get_theme_file_uri('/assets/component-playground.js'),[],filemtime(get_theme_file_path('/assets/component-playground.js')),true);},50);
