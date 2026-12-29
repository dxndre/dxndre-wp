<?php
/** Shared editorial sign-off for the Photography archive and service page. */
defined('ABSPATH') || exit;

function dx_render_photography_outro() {
    static $rendered = false;
    $is_photography_service = is_singular('service') && get_post_field('post_name', get_queried_object_id()) === 'photography';
    if ($rendered || (!is_page('photography') && !$is_photography_service) || post_password_required()) {
        return;
    }
    $rendered = true;
    ?>
    <nav class="dx-photography-outro" aria-label="Photography page">
        <p>Observe. Capture. Remember.</p>
        <a href="#main">Back to the top <span aria-hidden="true">↗</span></a>
    </nav>
    <?php
}

/** Curated supplied photographs, stored as normal editable Media/Photography records. */
function dx_photography_editorial($selection = 'archive') {
    $photos = get_option('dx_photography_editorial_set', []);
    if (!$photos) return '';
    $groups = [
        'archive' => [[0,5,8], 'Selected observations', 'A little light.<br>A different perspective.', 'Rivers, rain and the last light of the day.'],
        'service-city' => [[1,2,6,7], 'An eye for atmosphere', 'The familiar.<br>Seen differently.', 'A selection of my street and architectural photographs.'],
        'service-details' => [[3,4,9], 'Moments in between', 'The details<br>worth keeping.', 'Light, colour and everyday journeys, as captured.'],
    ];
    if (!isset($groups[$selection])) return '';
    [$indices,$eyebrow,$title,$intro] = $groups[$selection];
    ob_start(); ?>
    <section class="dx-photo-selection dx-photo-selection--<?php echo esc_attr($selection); ?>" aria-labelledby="dx-photo-selection-<?php echo esc_attr($selection); ?>">
      <header><div><p class="dxb-eyebrow service-eyebrow"><?php echo esc_html($eyebrow); ?></p><h2 id="dx-photo-selection-<?php echo esc_attr($selection); ?>"><?php echo wp_kses($title,['br'=>[]]); ?></h2></div><p><?php echo esc_html($intro); ?></p></header>
      <div class="dx-photo-selection__grid">
      <?php foreach ($indices as $position=>$index): if (empty($photos[$index]['id'])) continue; $photo=$photos[$index]; ?>
        <figure><a href="<?php echo esc_url(wp_get_attachment_image_url($photo['id'],'full')); ?>" data-dx-editorial-photo data-caption="<?php echo esc_attr($photo['title']); ?>" aria-label="<?php echo esc_attr('Enlarge '.$photo['title']); ?>"><?php echo wp_get_attachment_image($photo['id'],'large',false,['alt'=>$photo['alt'],'loading'=>'lazy','decoding'=>'async','sizes'=>'(max-width: 640px) 88vw, (max-width: 1024px) 44vw, 30vw']); ?><span aria-hidden="true">↗</span></a><figcaption><span><?php echo esc_html(str_pad($position+1,2,'0',STR_PAD_LEFT)); ?></span><?php echo esc_html($photo['title']); ?></figcaption></figure>
      <?php endforeach; ?>
      </div>
    </section>
    <?php return ob_get_clean();
}

function dx_photography_videography(){ob_start(); ?>
<section class="dx-photo-video" aria-labelledby="dx-photo-video-title"><div class="dx-photo-video-background" aria-hidden="true" style="background-image:url('<?php echo esc_url(get_theme_file_uri('/assets/video/photography-shoreline-loop.jpg')); ?>')"><video muted loop playsinline preload="none" poster="<?php echo esc_url(get_theme_file_uri('/assets/video/photography-shoreline-loop.jpg')); ?>" data-shore-src="<?php echo esc_url(get_theme_file_uri('/assets/video/photography-shoreline-loop.mp4')); ?>" tabindex="-1"></video></div><button type="button" class="dx-photo-video-toggle" aria-label="Pause background video" aria-pressed="false">Pause background <span aria-hidden="true">Ⅱ</span></button><div><p class="service-eyebrow">Optional videography / +£15</p><h2 id="dx-photo-video-title">Let the moment<br>keep moving.</h2><p>Add moving images to your photography shoot, filmed on an <strong>iPhone 16 Pro Max</strong> in <strong>4K at 60 fps</strong>.</p><p>For the atmosphere, movement and details a still photograph can’t quite hold. We’ll agree what you’d like captured as part of your brief.</p><a class="service-outline-button" href="<?php echo esc_url(home_url('/start-a-project/?enquiry_service=photography')); ?>">Discuss photos & video <span aria-hidden="true">↗</span></a></div><aside aria-label="Videography details"><dl><div><dt>Camera</dt><dd>iPhone 16 Pro Max</dd></div><div><dt>Recording</dt><dd>4K / 60 fps</dd></div><div><dt>Add to your shoot</dt><dd>+£15</dd></div><div><dt>Delivery</dt><dd>Original, unedited video files</dd></div></dl><p>No video editing or colour grading is included. Scope and file delivery are confirmed before booking.</p></aside></section>
<?php return ob_get_clean();}
