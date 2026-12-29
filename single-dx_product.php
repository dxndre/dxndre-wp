<?php
get_header();
while (have_posts()) { the_post(); dx_showcase_detail(get_the_ID()); }
get_footer();
