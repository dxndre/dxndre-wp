<?php
/** Financing information mirrors the existing accepted-quote payment options. */
defined('ABSPATH') || exit;
add_action('init',static function(){
 if(wp_parse_url(home_url(),PHP_URL_HOST)!=='dxndre.local'||get_page_by_path('financing'))return;
 wp_insert_post(['post_type'=>'page','post_status'=>'publish','post_name'=>'financing','post_title'=>'Financing','post_content'=>'Payment options for your project.']);
},40);
function dx_financing_cards(){
 return '<div class="dx-financing-options"><article class="is-recommended"><p class="dx-finance-label">Recommended</p><h3>Pay in 3</h3><p>Spread the agreed balance across project milestones: completion of design, completion of development, and 30 days after launch.</p><small>Where appropriate to the project. The final quotation confirms amounts and dates.</small></article><article><p class="dx-finance-label">A longer schedule</p><h3>Pay over 6 months</h3><p>For quotes over £600, spread payments over six monthly instalments. A one-off 5% charge applies to the full quotation.</p><small>The first instalment is due one month after the deposit.</small></article><article><p class="dx-finance-label">One clear payment</p><h3>Pay Upfront</h3><p>After accepting your final quotation, pay the deposit and remaining balance before work begins.</p><small>No payment is taken just for enquiring or using the calculator.</small></article></div>';
}
add_filter('the_content',static function($content){
 if(!is_main_query()||!in_the_loop()||!is_page(['services','pricing']))return $content;
 return $content.'<section class="dx-financing-preview"><p class="service-eyebrow">A payment plan that fits your project</p><h2>Plan the work.<br>Choose how to pay.</h2><p>Explore Pay in 3, six monthly instalments or paying upfront. Your accepted quotation confirms the payment schedule.</p>'.dx_financing_cards().'<a class="dx-financing-link" href="'.esc_url(home_url('/financing/')).'">Explore financing <span aria-hidden="true">↗</span></a></section>';
},40);
