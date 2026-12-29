<?php
/** Shared service detail shell. The main sections remain editable post content. */
$slug = get_post_field('post_name', get_the_ID());
$is_fixes = $slug === 'one-time-fixes';
$is_photography = $slug === 'photography';
// Match the hero engraving to the same EXIF values displayed in the photo lightbox.
$photo_orbit_attributes = static function ($attachment_id) {
    return [
        'alt' => '',
        'data-photo-technical' => wp_json_encode(function_exists('dxb_photo_technical') ? dxb_photo_technical($attachment_id) : []),
    ];
};
$enquiry_service = ['photography' => 'photography', 'one-time-fixes' => 'fixes', 'retainer' => 'support', 'design' => 'design-build', 'comprehensive' => 'design-build', 'wordpress-development' => 'wordpress', 'development' => 'custom-web'][$slug] ?? 'unsure';
$enquiry_url = add_query_arg('enquiry_service', $enquiry_service, home_url('/start-a-project/'));
$facts = [
    'photography' => ['A different perspective', 'People, places & brands', 'Photography', '£40 photography · optional 4K video +£15', 'Discuss your shoot'],
    'one-time-fixes' => ['Targeted technical support', 'Targeted improvements', 'Existing websites', 'One-off engagement', 'Share your issue'],
    'retainer' => ['Ongoing website support', 'Continuous improvements', 'Existing websites', 'Ongoing engagement', 'Discuss your needs'],
    'design' => ['Considered digital design', 'Interface design', 'New & existing websites', 'Design engagement', 'Share your brief'],
    'development' => ['Development beyond WordPress', 'Custom websites & tools', 'New & existing websites', 'Build engagement', 'Share your brief'],
    'wordpress-development' => ['Custom WordPress development', 'Flexible content systems', 'WordPress websites', 'Build engagement', 'Share your brief'],
    'comprehensive' => ['From first idea to launch', 'Design & development', 'New & existing websites', 'End-to-end engagement', 'Discuss your project'],
];
$details = $facts[$slug] ?? ['Digital services', 'Your project goals', 'Your website', 'Tailored engagement', 'Share your brief'];
?>
<article id="post-<?php the_ID(); ?>" <?php post_class(['service-detail', 'service-detail--' . sanitize_html_class($slug)]); ?>>
  <header class="service-detail-hero">
    <?php if (has_post_thumbnail()) : ?>
      <div class="service-detail-art" aria-hidden="true"><?php echo get_the_post_thumbnail(get_the_ID(), 'full', array_merge($is_photography ? $photo_orbit_attributes(get_post_thumbnail_id()) : ['alt' => ''], ['fetchpriority' => 'high', 'loading' => 'eager'])); ?></div>
    <?php endif; ?>
    <?php if ($is_photography) : ?><div class="dx-service-slides" aria-hidden="true"><?php foreach (array_column(array_intersect_key(get_option('dx_photography_editorial_set',[]),array_flip([1,2,7])),'id') ?: [1698,1696,1690] as $photo_id) echo wp_get_attachment_image($photo_id, 'full', false, array_merge($photo_orbit_attributes($photo_id), ['loading' => 'lazy'])); ?></div><button class="dx-slides-toggle" type="button" aria-pressed="false">Pause slideshow</button><?php endif; ?>
    <div class="service-detail-container service-detail-hero-content">
      <nav class="service-detail-navigation" aria-label="Service navigation"><a class="service-back dx-cta dx-cta--outline" href="<?php echo esc_url(home_url('/services/')); ?>"><span aria-hidden="true">←</span> All services</a>
      <?php if (($_GET['from-calculator'] ?? '') === '1') : ?><a class="dx-cta dx-cta--outline service-calculator-return" data-return-calculator href="<?php echo esc_url(home_url('/pricing-calculator/')); ?>">← Return to your calculator</a><?php endif; ?>
      </nav>
      <p class="service-eyebrow"><?php echo esc_html($details[0]); ?></p>
      <h1><?php if ($is_fixes) : ?>One-Time<br>Fixes<?php elseif ($slug === 'wordpress-development') : ?>WordPress<br>Development<?php elseif ($slug === 'development') : ?>Custom Web<br>Development<?php else : the_title(); endif; ?><span aria-hidden="true">.</span></h1>
      <?php if ($is_fixes) : ?>
        <p class="service-lead">Focused fixes for the issues holding your website back.</p>
        <p class="service-hero-description">From broken functionality to slow pages, get a clear path to a working website.</p>
      <?php elseif (has_excerpt()) : ?>
        <p class="service-lead"><?php echo esc_html(get_the_excerpt()); ?></p>
      <?php endif; ?>
      <div class="service-detail-actions"><div class="service-primary-actions">
      <button type="button" class="dx-cta dx-cta--outline" data-basket-service="<?php echo esc_attr($slug); ?>" data-basket-label="<?php echo esc_attr(get_the_title()); ?>">Add to cart <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 3h3l3 13h11l3-9H6 M9 21h.01 M18 21h.01"/></svg></button>
        <a class="service-outline-button" href="<?php echo esc_url($enquiry_url); ?>"><?php echo $is_photography ? 'Tell me about your shoot' : ($is_fixes ? 'Tell me about the issue' : 'Tell me about your project'); ?> <span aria-hidden="true">↗</span></a>
        </div><a class="service-text-link" href="#service-content">Explore what’s covered <span aria-hidden="true">↓</span></a>
      </div>
    </div>
  </header>
  <div class="service-detail-facts"><dl class="service-detail-container">
    <?php foreach (($is_photography ? ['Focus', 'Service', 'Price', 'Next step'] : ['Focus', 'Project type', 'Support', 'Next step']) as $index => $label) : ?>
      <div><dt><?php echo esc_html($label); ?></dt><dd><?php echo esc_html($details[$index + 1]); ?></dd></div>
    <?php endforeach; ?>
  </dl></div>
  <nav class="service-editorial-index service-detail-container" aria-label="On this service page">
    <span>Explore the service</span>
    <?php foreach (($is_photography ? ['service-content'=>'The perspective','service-enquiry'=>'Plan your shoot'] : ['service-approach'=>'The approach','service-coverage'=>'What’s included','service-process'=>'The process','service-fit'=>'The right fit','service-enquiry'=>'Let’s talk']) as $target=>$label): ?><a href="#<?php echo esc_attr($target); ?>"><?php echo esc_html($label); ?><span aria-hidden="true">↗</span></a><?php endforeach; ?>
  </nav>
  <div id="service-content" class="service-detail-body<?php echo $is_photography ? ' service-detail-container' : ''; ?>">
    <?php
    $editorial_content = apply_filters('the_content', get_the_content());
    foreach (['approach','coverage','process','fit'] as $section) $editorial_content = preg_replace('/(<section\b)([^>]*class="[^"]*service-'.$section.'[^"]*")/i', '$1 id="service-'.$section.'"$2', $editorial_content, 1);
    if ($is_photography) $editorial_content = preg_replace('~</section>~', '</section>' . dx_photography_editorial('service-city'), $editorial_content, 1);
    echo $editorial_content; // Trusted WordPress content, with stable in-page section anchors.
    if ($is_photography) echo dx_photography_editorial('service-details') . dx_photography_videography();
    wp_link_pages(['before' => '<nav class="service-detail-container">', 'after' => '</nav>']); ?>
  </div>
  <section id="service-enquiry" class="service-detail-enquiry service-detail-container" aria-labelledby="service-enquiry-title">
    <div><p class="dx-enquiry-chapter">YOUR NEXT CHAPTER <span aria-hidden="true">↘</span></p><p class="service-eyebrow"><?php echo $is_fixes ? 'Start with the problem' : 'Let’s work together'; ?></p>
      <h2 id="service-enquiry-title"><?php echo $is_fixes ? 'Let’s get it<br>working.' : ($is_photography ? 'Let’s capture<br>your story.' : 'Let’s build<br>something meaningful.'); ?></h2>
      <p><?php echo $is_fixes ? 'Tell me what’s happening and I’ll help you find the next step.' : 'Share your brief and we can discuss the next step.'; ?></p>
      <p class="service-form-hint"><?php echo $is_photography ? 'Share your location, the kind of images you have in mind and whether you’d like iPhone videography in 4K at 60 fps (+£15).' : 'Include your website URL and any useful details in your message.'; ?></p>
    </div>
    <div class="service-detail-form"><p class="dx-enquiry-form-heading">01 / START THE CONVERSATION <span><?php echo esc_html($details[1]); ?></span></p>
      <?php
      if (shortcode_exists('fluentform')) {
          // Reuse the existing form and its delivery, validation and spam protection.
          $form = do_shortcode('[fluentform id="3"]');
          $form = str_replace('https://dxndre.co.uk/privacy-policy/', esc_url(home_url('/privacy-policy/')), $form);
          echo $form; // Trusted output from the installed form plugin.
      } else {
          echo '<a class="service-outline-button" href="' . esc_url($enquiry_url) . '">Send an enquiry <span aria-hidden="true">↗</span></a>';
      }
      ?>
    </div>
  </section>
  <?php
  $related = get_posts(['post_type' => 'service', 'post_status' => 'publish', 'numberposts' => 2, 'post__not_in' => [get_the_ID()], 'orderby' => 'menu_order title', 'order' => 'ASC']);
  if ($is_fixes) {
      $preferred = [];
      foreach (['retainer', 'wordpress-development'] as $related_slug) {
          $related_post = get_page_by_path($related_slug, OBJECT, 'service');
          if ($related_post && $related_post->post_status === 'publish') $preferred[] = $related_post;
      }
      if ($preferred) $related = $preferred;
  }
  if ($related) : ?>
    <nav class="service-detail-related service-detail-container" aria-label="Related services">
      <p class="service-eyebrow">Other ways to work together</p><div class="service-related-grid">
      <?php foreach ($related as $service) : ?>
        <a href="<?php echo esc_url(get_permalink($service)); ?>"><h3><?php echo esc_html(get_the_title($service)); ?></h3><p><?php echo esc_html(wp_trim_words(get_the_excerpt($service), 15)); ?></p><span aria-hidden="true">↗</span></a>
      <?php endforeach; ?>
      </div>
    </nav>
  <?php endif; ?>
  <?php edit_post_link('Edit service', '<div class="service-detail-container">', '</div>'); ?>
</article>
