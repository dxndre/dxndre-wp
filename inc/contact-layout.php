<?php
/** Contact composition: preserve the CMS form, fields, consent and delivery handlers. */
defined('ABSPATH') || exit;
add_filter('render_block_core/group',function($html,$block){
 if(!is_page('contact')||!str_contains(' '.($block['attrs']['className']??'').' ',' dx-contact-aside '))return $html;
 $portrait='<figure class="dx-contact-portrait"><img src="'.esc_url(get_theme_file_uri('/assets/img/menu-portrait.webp')).'" width="144" height="144" alt="D’André Phillips" decoding="async"><span aria-hidden="true">↘</span></figure>';
 $location = '<button type="button" class="dx-site-guide-open" aria-haspopup="dialog">Ask my site guide <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6 4V6a2 2 0 0 1 2-2Z"/><path d="M8 9h8M8 13h5"/></svg></button><p class="dx-site-guide-note">Quick answers about my work and services.</p><div class="dx-contact-location"><small>London, UK</small><time data-london-live></time></div>';
 $end = strrpos($html, '</div>');
 if ($end !== false) $html = substr_replace($html, $location, $end, 0);
 return preg_replace('/(<div\b[^>]*>)/','$1'.$portrait,$html,1);
},20,2);
add_action('wp_enqueue_scripts',function(){if(is_page('contact')||is_singular('service'))wp_enqueue_script('dx-contact-layout',get_theme_file_uri('/assets/contact-layout.js'),[],filemtime(get_theme_file_path('/assets/contact-layout.js')),true);},60);
