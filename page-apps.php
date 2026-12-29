<?php
/** Template Name: Apps */
get_header();
?>
<?php dx_apps_marketplace(); ?>
<?php if (get_posts(['post_type'=>'dx_product','post_status'=>'publish','has_password'=>false,'posts_per_page'=>1,'fields'=>'ids'])) : ?>
<section class="dx-showcase"><header class="dx-showcase-hero"><p class="dx-eyebrow">Apps & digital products</p><h2>More from DXNDRE</h2><p>Explore the products taking shape and those ready to use.</p></header><?php dx_showcase_list(); ?></section>
<?php endif; get_footer(); ?>
