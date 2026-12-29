<?php
get_header();
while(have_posts()){the_post();if(!dx_n118_feature_available('packages')||!dx_n118_package_ready(get_the_ID()))continue;$d=dx_showcase_data(get_the_ID());?>
<article class="dx-showcase"><header class="dx-showcase-hero"><p class="dx-eyebrow">N118 Fitness / Coaching</p><h1><?php the_title(); ?></h1><p><?php echo esc_html($d['structure']); ?></p><p><?php echo esc_html($d['duration']); ?> minutes · <?php echo esc_html(dxbs_money(dxbs_minor_units($d['price']))); ?></p></header><div class="dx-showcase-content"><?php the_content(); ?></div><?php if(dx_n118_feature_available('enquiries')): ?><a class="dx-cta" href="<?php echo esc_url(add_query_arg('enquiry_service','fitness',home_url('/start-a-project/'))); ?>">Ask about coaching ↗</a><?php endif; ?></article>
<?php }
get_footer();
