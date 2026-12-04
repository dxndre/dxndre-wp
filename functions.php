<?php

/**
 * Include Theme Customizer.
 *
 * @since v1.0
 */
$theme_customizer = __DIR__ . '/inc/customizer.php';
if ( is_readable( $theme_customizer ) ) {
	require_once $theme_customizer;
}

if ( ! function_exists( 'dxndre_setup_theme' ) ) {
	/**
	 * General Theme Settings.
	 *
	 * @since v1.0
	 *
	 * @return void
	 */
	function dxndre_setup_theme() {
		// Make theme available for translation: Translations can be filed in the /languages/ directory.
		load_theme_textdomain( 'dxndre', __DIR__ . '/languages' );

		/**
		 * Set the content width based on the theme's design and stylesheet.
		 *
		 * @since v1.0
		 */
		global $content_width;
		if ( ! isset( $content_width ) ) {
			$content_width = 800;
		}

		// Theme Support.
		add_theme_support( 'title-tag' );
		add_theme_support( 'automatic-feed-links' );
		add_theme_support( 'post-thumbnails' );
		add_theme_support(
			'html5',
			array(
				'search-form',
				'comment-form',
				'comment-list',
				'gallery',
				'caption',
				'script',
				'style',
				'navigation-widgets',
			)
		);

		// Add support for Block Styles.
		add_theme_support( 'wp-block-styles' );
		// Add support for full and wide alignment.
		add_theme_support( 'align-wide' );
		// Add support for Editor Styles.
		add_theme_support( 'editor-styles' );
		// Enqueue Editor Styles.
		add_editor_style( 'style-editor.css' );

		// Default attachment display settings.
		update_option( 'image_default_align', 'none' );
		update_option( 'image_default_link_type', 'none' );
		update_option( 'image_default_size', 'large' );

		// Custom CSS styles of WorPress gallery.
		add_filter( 'use_default_gallery_style', '__return_false' );
	}
	add_action( 'after_setup_theme', 'dxndre_setup_theme' );

	/**
	 * Enqueue editor stylesheet (for iframed Post Editor):
	 * https://make.wordpress.org/core/2023/07/18/miscellaneous-editor-changes-in-wordpress-6-3/#post-editor-iframed
	 *
	 * @since v3.5.1
	 *
	 * @return void
	 */
	function dxndre_load_editor_styles() {
		if ( is_admin() ) {
			wp_enqueue_style( 'editor-style', get_theme_file_uri( 'style-editor.css' ) );
		}
	}
	add_action( 'enqueue_block_assets', 'dxndre_load_editor_styles' );

	// Disable Block Directory: https://github.com/WordPress/gutenberg/blob/trunk/docs/reference-guides/filters/editor-filters.md#block-directory
	remove_action( 'enqueue_block_editor_assets', 'wp_enqueue_editor_block_directory_assets' );
	remove_action( 'enqueue_block_editor_assets', 'gutenberg_enqueue_block_editor_assets_block_directory' );
}

if ( ! function_exists( 'wp_body_open' ) ) {
	/**
	 * Fire the wp_body_open action.
	 *
	 * Added for backwards compatibility to support pre 5.2.0 WordPress versions.
	 *
	 * @since v2.2
	 *
	 * @return void
	 */
	function wp_body_open() {
		do_action( 'wp_body_open' );
	}
}

if ( ! function_exists( 'dxndre_add_user_fields' ) ) {
	/**
	 * Add new User fields to Userprofile:
	 * get_user_meta( $user->ID, 'facebook_profile', true );
	 *
	 * @since v1.0
	 *
	 * @param array $fields User fields.
	 *
	 * @return array
	 */
	function dxndre_add_user_fields( $fields ) {
		// Add new fields.
		$fields['facebook_profile'] = 'Facebook URL';
		$fields['twitter_profile']  = 'Twitter URL';
		$fields['linkedin_profile'] = 'LinkedIn URL';
		$fields['xing_profile']     = 'Xing URL';
		$fields['github_profile']   = 'GitHub URL';

		return $fields;
	}
	add_filter( 'user_contactmethods', 'dxndre_add_user_fields' );
}

/**
 * Test if a page is a blog page.
 * if ( is_blog() ) { ... }
 *
 * @since v1.0
 *
 * @global WP_Post $post Global post object.
 *
 * @return bool
 */
function is_blog() {
	global $post;
	$posttype = get_post_type( $post );

	return ( ( is_archive() || is_author() || is_category() || is_home() || is_single() || ( is_tag() && ( 'post' === $posttype ) ) ) ? true : false );
}

/**
 * Disable comments for Media (Image-Post, Jetpack-Carousel, etc.)
 *
 * @since v1.0
 *
 * @param bool $open    Comments open/closed.
 * @param int  $post_id Post ID.
 *
 * @return bool
 */
function dxndre_filter_media_comment_status( $open, $post_id = null ) {
	$media_post = get_post( $post_id );

	if ( 'attachment' === $media_post->post_type ) {
		return false;
	}

	return $open;
}
add_filter( 'comments_open', 'dxndre_filter_media_comment_status', 10, 2 );

/**
 * Style Edit buttons as badges: https://getbootstrap.com/docs/5.0/components/badge
 *
 * @since v1.0
 *
 * @param string $link Post Edit Link.
 *
 * @return string
 */
function dxndre_custom_edit_post_link( $link ) {
	return str_replace( 'class="post-edit-link"', 'class="post-edit-link badge bg-secondary"', $link );
}
add_filter( 'edit_post_link', 'dxndre_custom_edit_post_link' );

/**
 * Style Edit buttons as badges: https://getbootstrap.com/docs/5.0/components/badge
 *
 * @since v1.0
 *
 * @param string $link Comment Edit Link.
 */
function dxndre_custom_edit_comment_link( $link ) {
	return str_replace( 'class="comment-edit-link"', 'class="comment-edit-link badge bg-secondary"', $link );
}
add_filter( 'edit_comment_link', 'dxndre_custom_edit_comment_link' );

/**
 * Responsive oEmbed filter: https://getbootstrap.com/docs/5.0/helpers/ratio
 *
 * @since v1.0
 *
 * @param string $html Inner HTML.
 *
 * @return string
 */
function dxndre_oembed_filter( $html ) {
	return '<div class="ratio ratio-16x9">' . $html . '</div>';
}
add_filter( 'embed_oembed_html', 'dxndre_oembed_filter', 10 );

if ( ! function_exists( 'dxndre_content_nav' ) ) {
	/**
	 * Display a navigation to next/previous pages when applicable.
	 *
	 * @since v1.0
	 *
	 * @param string $nav_id Navigation ID.
	 */
	function dxndre_content_nav( $nav_id ) {
		global $wp_query;

		if ( $wp_query->max_num_pages > 1 ) {
			?>
			<div id="<?php echo esc_attr( $nav_id ); ?>" class="d-flex mb-4 justify-content-between">
				<div><?php next_posts_link( '<span aria-hidden="true">&larr;</span> ' . esc_html__( 'Older posts', 'dxndre' ) ); ?></div>
				<div><?php previous_posts_link( esc_html__( 'Newer posts', 'dxndre' ) . ' <span aria-hidden="true">&rarr;</span>' ); ?></div>
			</div><!-- /.d-flex -->
			<?php
		} else {
			echo '<div class="clearfix"></div>';
		}
	}

	/**
	 * Add Class.
	 *
	 * @since v1.0
	 *
	 * @return string
	 */
	function posts_link_attributes() {
		return 'class="btn btn-secondary btn-lg"';
	}
	add_filter( 'next_posts_link_attributes', 'posts_link_attributes' );
	add_filter( 'previous_posts_link_attributes', 'posts_link_attributes' );
}

/**
 * Init Widget areas in Sidebar.
 *
 * @since v1.0
 *
 * @return void
 */
function dxndre_widgets_init() {
	// Area 1.
	register_sidebar(
		array(
			'name'          => 'Primary Widget Area (Sidebar)',
			'id'            => 'primary_widget_area',
			'before_widget' => '',
			'after_widget'  => '',
			'before_title'  => '<h3 class="widget-title">',
			'after_title'   => '</h3>',
		)
	);

	// Area 2.
	register_sidebar(
		array(
			'name'          => 'Secondary Widget Area (Header Navigation)',
			'id'            => 'secondary_widget_area',
			'before_widget' => '',
			'after_widget'  => '',
			'before_title'  => '<h3 class="widget-title">',
			'after_title'   => '</h3>',
		)
	);

	// Area 3.
	register_sidebar(
		array(
			'name'          => 'Third Widget Area (Footer)',
			'id'            => 'third_widget_area',
			'before_widget' => '',
			'after_widget'  => '',
			'before_title'  => '<h3 class="widget-title">',
			'after_title'   => '</h3>',
		)
	);
}
add_action( 'widgets_init', 'dxndre_widgets_init' );

if ( ! function_exists( 'dxndre_article_posted_on' ) ) {
	/**
	 * "Theme posted on" pattern.
	 *
	 * @since v1.0
	 */
	function dxndre_article_posted_on() {
		printf(
			wp_kses_post( __( '<span class="sep">Posted on </span><a href="%1$s" title="%2$s" rel="bookmark"><time class="entry-date" datetime="%3$s">%4$s</time></a><span class="by-author"> <span class="sep"> by </span> <span class="author-meta vcard"><a class="url fn n" href="%5$s" title="%6$s" rel="author">%7$s</a></span></span>', 'dxndre' ) ),
			esc_url( get_permalink() ),
			esc_attr( get_the_date() . ' - ' . get_the_time() ),
			esc_attr( get_the_date( 'c' ) ),
			esc_html( get_the_date() . ' - ' . get_the_time() ),
			esc_url( get_author_posts_url( (int) get_the_author_meta( 'ID' ) ) ),
			sprintf( esc_attr__( 'View all posts by %s', 'dxndre' ), get_the_author() ),
			get_the_author()
		);
	}
}

/**
 * Template for Password protected post form.
 *
 * @since v1.0
 *
 * @global WP_Post $post Global post object.
 *
 * @return string
 */
function dxndre_password_form() {
	global $post;
	$label = 'pwbox-' . ( empty( $post->ID ) ? wp_rand() : $post->ID );

	$output                  = '<div class="row">';
		$output             .= '<form action="' . esc_url( site_url( 'wp-login.php?action=postpass', 'login_post' ) ) . '" method="post">';
		$output             .= '<h4 class="col-md-12 alert alert-warning">' . esc_html__( 'This content is password protected. To view it please enter your password below.', 'dxndre' ) . '</h4>';
			$output         .= '<div class="col-md-6">';
				$output     .= '<div class="input-group">';
					$output .= '<input type="password" name="post_password" id="' . esc_attr( $label ) . '" placeholder="' . esc_attr__( 'Password', 'dxndre' ) . '" class="form-control" />';
					$output .= '<div class="input-group-append"><input type="submit" name="submit" class="btn btn-primary" value="' . esc_attr__( 'Submit', 'dxndre' ) . '" /></div>';
				$output     .= '</div><!-- /.input-group -->';
			$output         .= '</div><!-- /.col -->';
		$output             .= '</form>';
	$output                 .= '</div><!-- /.row -->';

	return $output;
}
add_filter( 'the_password_form', 'dxndre_password_form' );


if ( ! function_exists( 'dxndre_comment' ) ) {
	/**
	 * Style Reply link.
	 *
	 * @since v1.0
	 *
	 * @param string $link Link output.
	 *
	 * @return string
	 */
	function dxndre_replace_reply_link_class( $link ) {
		return str_replace( "class='comment-reply-link", "class='comment-reply-link btn btn-outline-secondary", $link );
	}
	add_filter( 'comment_reply_link', 'dxndre_replace_reply_link_class' );

	/**
	 * Template for comments and pingbacks:
	 * add function to comments.php ... wp_list_comments( array( 'callback' => 'dxndre_comment' ) );
	 *
	 * @since v1.0
	 *
	 * @param object $comment Comment object.
	 * @param array  $args    Comment args.
	 * @param int    $depth   Comment depth.
	 */
	function dxndre_comment( $comment, $args, $depth ) {
		$GLOBALS['comment'] = $comment;
		switch ( $comment->comment_type ) :
			case 'pingback':
			case 'trackback':
				?>
		<li class="post pingback">
			<p>
				<?php
					esc_html_e( 'Pingback:', 'dxndre' );
					comment_author_link();
					edit_comment_link( esc_html__( 'Edit', 'dxndre' ), '<span class="edit-link">', '</span>' );
				?>
			</p>
				<?php
				break;
			default:
				?>
		<li <?php comment_class(); ?> id="li-comment-<?php comment_ID(); ?>">
			<article id="comment-<?php comment_ID(); ?>" class="comment">
				<footer class="comment-meta">
					<div class="comment-author vcard">
						<?php
							$avatar_size = ( '0' !== $comment->comment_parent ? 68 : 136 );
							echo get_avatar( $comment, $avatar_size );

							/* Translators: 1: Comment author, 2: Date and time */
							printf(
								wp_kses_post( __( '%1$s, %2$s', 'dxndre' ) ),
								sprintf( '<span class="fn">%s</span>', get_comment_author_link() ),
								sprintf(
									'<a href="%1$s"><time datetime="%2$s">%3$s</time></a>',
									esc_url( get_comment_link( $comment->comment_ID ) ),
									get_comment_time( 'c' ),
									/* Translators: 1: Date, 2: Time */
									sprintf( esc_html__( '%1$s ago', 'dxndre' ), human_time_diff( (int) get_comment_time( 'U' ), current_time( 'timestamp' ) ) )
								)
							);

							edit_comment_link( esc_html__( 'Edit', 'dxndre' ), '<span class="edit-link">', '</span>' );
						?>
					</div><!-- .comment-author .vcard -->

					<?php if ( '0' === $comment->comment_approved ) { ?>
						<em class="comment-awaiting-moderation">
							<?php esc_html_e( 'Your comment is awaiting moderation.', 'dxndre' ); ?>
						</em>
						<br />
					<?php } ?>
				</footer>

				<div class="comment-content"><?php comment_text(); ?></div>

				<div class="reply">
					<?php
						comment_reply_link(
							array_merge(
								$args,
								array(
									'reply_text' => esc_html__( 'Reply', 'dxndre' ) . ' <span>&darr;</span>',
									'depth'      => $depth,
									'max_depth'  => $args['max_depth'],
								)
							)
						);
					?>
				</div><!-- /.reply -->
			</article><!-- /#comment-## -->
				<?php
				break;
		endswitch;
	}

	/**
	 * Custom Comment form.
	 *
	 * @since v1.0
	 * @since v1.1: Added 'submit_button' and 'submit_field'
	 * @since v2.0.2: Added '$consent' and 'cookies'
	 *
	 * @param array $args    Form args.
	 * @param int   $post_id Post ID.
	 *
	 * @return array
	 */
	function dxndre_custom_commentform( $args = array(), $post_id = null ) {
		if ( null === $post_id ) {
			$post_id = get_the_ID();
		}

		$commenter     = wp_get_current_commenter();
		$user          = wp_get_current_user();
		$user_identity = $user->exists() ? $user->display_name : '';

		$args = wp_parse_args( $args );

		$req      = get_option( 'require_name_email' );
		$aria_req = ( $req ? " aria-required='true' required" : '' );
		$consent  = ( empty( $commenter['comment_author_email'] ) ? '' : ' checked="checked"' );
		$fields   = array(
			'author'  => '<div class="form-floating mb-3">
							<input type="text" id="author" name="author" class="form-control" value="' . esc_attr( $commenter['comment_author'] ) . '" placeholder="' . esc_html__( 'Name', 'dxndre' ) . ( $req ? '*' : '' ) . '"' . $aria_req . ' />
							<label for="author">' . esc_html__( 'Name', 'dxndre' ) . ( $req ? '*' : '' ) . '</label>
						</div>',
			'email'   => '<div class="form-floating mb-3">
							<input type="email" id="email" name="email" class="form-control" value="' . esc_attr( $commenter['comment_author_email'] ) . '" placeholder="' . esc_html__( 'Email', 'dxndre' ) . ( $req ? '*' : '' ) . '"' . $aria_req . ' />
							<label for="email">' . esc_html__( 'Email', 'dxndre' ) . ( $req ? '*' : '' ) . '</label>
						</div>',
			'url'     => '',
			'cookies' => '<p class="form-check mb-3 comment-form-cookies-consent">
							<input id="wp-comment-cookies-consent" name="wp-comment-cookies-consent" class="form-check-input" type="checkbox" value="yes"' . $consent . ' />
							<label class="form-check-label" for="wp-comment-cookies-consent">' . esc_html__( 'Save my name, email, and website in this browser for the next time I comment.', 'dxndre' ) . '</label>
						</p>',
		);

		$defaults = array(
			'fields'               => apply_filters( 'comment_form_default_fields', $fields ),
			'comment_field'        => '<div class="form-floating mb-3">
											<textarea id="comment" name="comment" class="form-control" aria-required="true" required placeholder="' . esc_attr__( 'Comment', 'dxndre' ) . ( $req ? '*' : '' ) . '"></textarea>
											<label for="comment">' . esc_html__( 'Comment', 'dxndre' ) . '</label>
										</div>',
			/** This filter is documented in wp-includes/link-template.php */
			'must_log_in'          => '<p class="must-log-in">' . sprintf( wp_kses_post( __( 'You must be <a href="%s">logged in</a> to post a comment.', 'dxndre' ) ), wp_login_url( esc_url( get_permalink( get_the_ID() ) ) ) ) . '</p>',
			/** This filter is documented in wp-includes/link-template.php */
			'logged_in_as'         => '<p class="logged-in-as">' . sprintf( wp_kses_post( __( 'Logged in as <a href="%1$s">%2$s</a>. <a href="%3$s" title="Log out of this account">Log out?</a>', 'dxndre' ) ), get_edit_user_link(), $user->display_name, wp_logout_url( apply_filters( 'the_permalink', esc_url( get_permalink( get_the_ID() ) ) ) ) ) . '</p>',
			'comment_notes_before' => '<p class="small comment-notes">' . esc_html__( 'Your Email address will not be published.', 'dxndre' ) . '</p>',
			'comment_notes_after'  => '',
			'id_form'              => 'commentform',
			'id_submit'            => 'submit',
			'class_submit'         => 'btn btn-primary',
			'name_submit'          => 'submit',
			'title_reply'          => '',
			'title_reply_to'       => esc_html__( 'Leave a Reply to %s', 'dxndre' ),
			'cancel_reply_link'    => esc_html__( 'Cancel reply', 'dxndre' ),
			'label_submit'         => esc_html__( 'Post Comment', 'dxndre' ),
			'submit_button'        => '<input type="submit" id="%2$s" name="%1$s" class="%3$s" value="%4$s" />',
			'submit_field'         => '<div class="form-submit">%1$s %2$s</div>',
			'format'               => 'html5',
		);

		return $defaults;
	}
	add_filter( 'comment_form_defaults', 'dxndre_custom_commentform' );
}

if ( function_exists( 'register_nav_menus' ) ) {
	/**
	 * Nav menus.
	 *
	 * @since v1.0
	 *
	 * @return void
	 */
	register_nav_menus(
		array(
			'main-menu'   => 'Main Navigation Menu',
			'footer-menu' => 'Footer Menu',
		)
	);
}

// Custom Nav Walker: wp_bootstrap_navwalker().
$custom_walker = __DIR__ . '/inc/wp-bootstrap-navwalker.php';
if ( is_readable( $custom_walker ) ) {
	require_once $custom_walker;
}

$custom_walker_footer = __DIR__ . '/inc/wp-bootstrap-navwalker-footer.php';
if ( is_readable( $custom_walker_footer ) ) {
	require_once $custom_walker_footer;
}

/**
 * Loading All CSS Stylesheets and Javascript Files.
 *
 * @since v1.0
 *
 * @return void
 */
function dxndre_scripts_loader() {
	$theme_version = wp_get_theme()->get( 'Version' );

	// 1. Styles.
	wp_enqueue_style( 'style', get_theme_file_uri( 'style.css' ), array(), $theme_version, 'all' );

	if ( is_rtl() ) {
		wp_enqueue_style( 'rtl', get_theme_file_uri( 'build/rtl.css' ), array(), $theme_version, 'all' );
	}

	// 2. Scripts.

	if ( is_singular() && comments_open() && get_option( 'thread_comments' ) ) {
		wp_enqueue_script( 'comment-reply' );
	}
}
add_action( 'wp_enqueue_scripts', 'dxndre_scripts_loader' );

/**
 * Enqueue Google Fonts.
 *
 * @since v1.0
 */
function dxndre_enqueue_google_fonts() {

	$google_fonts_url = 'https://fonts.googleapis.com/css2'
		. '?family=Inter:wght@400;500'
		. '&family=Handlee'
		. '&display=swap';

	wp_enqueue_style(
		'dxndre-google-fonts',
		$google_fonts_url,
		array(),
		null
	);
}
add_action( 'wp_enqueue_scripts', 'dxndre_enqueue_google_fonts' );

// Registering Footer Navigation Menus

register_nav_menus([
  'footer_work'      => __('Footer – Work', 'dxndre'),
  'footer_services'  => __('Footer – Services', 'dxndre'),
  'footer_personal'  => __('Footer – Personal', 'dxndre'),
  'footer_contact'   => __('Footer – Get In Touch', 'dxndre'),
]);

/**
 * Add page slug as a body class.
 *
 * @since v1.0
 *
 * @param array $classes Body classes.
 *
 * @return array
 */
function dxndre_add_page_slug_to_body_class( $classes ) {
	if ( is_page() ) {
		$page_slug = get_post_field( 'post_name', get_the_ID() );
		$classes[] = 'page-' . $page_slug;
	}

	return $classes;
}
add_filter( 'body_class', 'dxndre_add_page_slug_to_body_class' );

// One source owns the compiled entry and the small pre-paint bootstraps.
function dxndre_print_theme_bootstrap( $name ) {
	if ( ! in_array( $name, array( 'adaptive-home', 'legal-views', 'gym-theme' ), true ) ) { return; }
	static $source = null;
	if ( null === $source ) {
		$file = get_theme_file_path( 'assets/main.js' );
		$source = is_readable( $file ) ? file_get_contents( $file ) : '';
	}
	$start = '// DX_EARLY_SCRIPT_BEGIN:' . $name . "\n";
	$end = '// DX_EARLY_SCRIPT_END:' . $name;
	$position = strpos( $source, $start );
	if ( false === $position ) { return; }
	$position += strlen( $start );
	$finish = strpos( $source, $end, $position );
	if ( false === $finish ) { return; }
	wp_print_inline_script_tag( substr( $source, $position, $finish - $position ), array( 'id' => 'dx-' . $name . '-bootstrap' ) );
}

// Build process. Admin screens explicitly enqueue this same entry where needed.
$asset = include get_theme_file_path('build/index.asset.php');
if ( ! is_admin() ) {
	wp_enqueue_script( 'dxndre-theme', get_theme_file_uri('build/index.js'), $asset['dependencies'], $asset['version'], array( 'in_footer' => true, 'strategy' => 'defer' ) );
	wp_enqueue_style( 'dxndre-theme', get_theme_file_uri('build/index.css'), [], $asset['version'] );
}

// Map controllers now live in the unified entry: load Leaflet before that entry.
add_action( 'wp_enqueue_scripts', function () {
	$scripts = wp_scripts();
	if ( wp_script_is( 'leaflet-js', 'enqueued' ) && isset( $scripts->registered['dxndre-theme'] ) ) {
		$scripts->registered['dxndre-theme']->deps = array_values( array_unique( array_merge( $scripts->registered['dxndre-theme']->deps, array( 'leaflet-js' ) ) ) );
	}
}, 999 );

// Frontend body class

add_filter('body_class', function ($classes) {
	if (!is_admin()) {
		$classes[] = 'is-frontend';
	}
	return $classes;
});


// Client User Type

add_action('init', function () {
    if (!get_role('client')) {
        add_role(
            'client',
            'Client',
            [
                'read' => true,
                'edit_posts' => true,
                'delete_posts' => false,
                'upload_files' => false,
            ]
        );
    }
});

// Prevent Clients from accessing wp-admin

add_action('admin_init', function () {

    // Always allow admin-post.php
    if (
        isset($_SERVER['SCRIPT_NAME']) &&
        str_contains($_SERVER['SCRIPT_NAME'], 'admin-post.php')
    ) {
        return;
    }

    if (
        is_user_logged_in() &&
        current_user_can('client') &&
        !wp_doing_ajax()
    ) {
        wp_safe_redirect(home_url('/dashboard'));
        exit;
    }
});

// Clients to use custom login screen 

add_action('template_redirect', function () {
    if (
        is_page('login') &&
        $_SERVER['REQUEST_METHOD'] === 'POST'
    ) {
        if (
            !isset($_POST['dx_login_nonce']) ||
            !wp_verify_nonce($_POST['dx_login_nonce'], 'dx_login')
        ) {
            wp_die('Security check failed');
        }

        $creds = [
            'user_login'    => sanitize_text_field($_POST['username']),
            'user_password' => $_POST['password'],
            'remember'      => true
        ];

        $user = wp_signon($creds, false);

        if (is_wp_error($user)) {
            wp_redirect(add_query_arg('login', 'failed', wp_get_referer()));
            exit;
        }

        wp_redirect(home_url('/dashboard'));
        exit;
    }
});

// Signup logic

add_action('template_redirect', function () {
    if (
        is_page('signup') &&
        $_SERVER['REQUEST_METHOD'] === 'POST'
    ) {
        if (
            !isset($_POST['dx_signup_nonce']) ||
            !wp_verify_nonce($_POST['dx_signup_nonce'], 'dx_signup')
        ) {
            wp_die('Security check failed');
        }

        $email = sanitize_email($_POST['email']);
        $password = $_POST['password'];

        if (email_exists($email)) {
            wp_die('Email already registered');
        }

        $user_id = wp_create_user($email, $password, $email);

        if (is_wp_error($user_id)) {
            wp_die('Could not create user');
        }

        wp_update_user([
            'ID' => $user_id,
            'display_name' => sanitize_text_field($_POST['name']),
            'role' => 'client'
        ]);

        wp_set_current_user($user_id);
        wp_set_auth_cookie($user_id);

        wp_redirect(home_url('/dashboard'));
        exit;
    }
});

// Forgot Password Logic

add_action('template_redirect', function () {
    if (
        is_page('forgot-password') &&
        $_SERVER['REQUEST_METHOD'] === 'POST'
    ) {
        if (
            !isset($_POST['dx_forgot_nonce']) ||
            !wp_verify_nonce($_POST['dx_forgot_nonce'], 'dx_forgot')
        ) {
            wp_die('Security check failed');
        }

        $user = get_user_by('email', sanitize_email($_POST['email']));

        if (!$user) {
            wp_die('No user found');
        }

        retrieve_password($user->user_login);

        wp_redirect(home_url('/login?reset=sent'));
        exit;
    }
});

// Handling Signups and saving ACF data to user profile

add_action('template_redirect', function () {

	if (!isset($_POST['dx_register_nonce'])) {
		return;
	}

	if (!wp_verify_nonce($_POST['dx_register_nonce'], 'dx_register')) {
		return;
	}

	$username   = sanitize_user($_POST['username']);
	$email      = sanitize_email($_POST['email']);
	$password   = $_POST['password'];
	$password_2 = $_POST['password_repeat'];

	$company    = sanitize_text_field($_POST['company'] ?? '');
	$projectref = sanitize_text_field($_POST['projectref'] ?? '');

	// Terms must be accepted
	if (empty($_POST['terms'])) {
		wp_die('You must accept the Terms of Service.');
	}

	// Password match
	if ($password !== $password_2) {
		wp_die('Passwords do not match.');
	}

	// Existing user checks
	if (username_exists($username) || email_exists($email)) {
		wp_die('User already exists.');
	}

	$user_id = wp_create_user($username, $password, $email);

	if (is_wp_error($user_id)) {
		wp_die($user_id->get_error_message());
	}

	// Assign role
	wp_update_user([
		'ID'   => $user_id,
		'role' => 'subscriber' // or "client" if you create a custom role
	]);

	// ✅ Save ACF fields
	if (function_exists('update_field')) {
		update_field('company', $company, 'user_' . $user_id);
		update_field('client_reference', $projectref, 'user_' . $user_id);
	}

	// Redirect on success
	wp_redirect(add_query_arg('register', 'success', wp_get_referer()));
	exit;
});

// Including Client Portal Files

require_once get_template_directory() . '/inc/portal/redirects.php';

error_log('ABOUT TO LOAD TICKETS FILE');
require_once get_template_directory() . '/inc/portal/tickets.php';
error_log('TICKETS FILE REQUIRED');

// Client Portal Submission Handler

error_log('DX HANDLER LOADED');

add_action('admin_post_dx_submit_ticket', 'dx_handle_ticket_submission');
add_action('admin_post_nopriv_dx_submit_ticket', 'dx_handle_ticket_submission');

function dx_handle_ticket_submission() {
    dxcp_legacy_submit_ticket();
}

// Client Ticket update logging

add_action('admin_post_dx_update_ticket', 'dx_handle_ticket_update');

function dx_handle_ticket_update() {
    dxcp_legacy_update_ticket();
}

// Rewrite rule after ticket submission - client gets redirected to see the ticket they've created

// Ticket single view routing
add_action('init', function () {
	add_rewrite_rule(
		'^dashboard/ticket/([0-9]+)/?$',
		'index.php?pagename=dashboard/ticket&ticket_id=$matches[1]',
		'top'
	);
});

// Allow ticket_id as query var
add_filter('query_vars', function ($vars) {
	$vars[] = 'ticket_id';
	return $vars;
});

// AJAX Handler for the tab switching for the Client Ticket Portal

add_action('wp_ajax_dx_load_ticket_panel', 'dx_load_ticket_panel');

function dx_load_ticket_panel() {

	if (!is_user_logged_in()) {
		wp_send_json_error('Not authorised');
	}

	check_ajax_referer('dx_dashboard', 'nonce');

	$ticket_id = isset($_POST['ticket_id']) ? (int) $_POST['ticket_id'] : 0;

	if (!$ticket_id) {
		wp_send_json_error('Invalid ticket');
	}

	$ticket = get_post($ticket_id);

	if (
		!$ticket ||
		$ticket->post_type !== 'ticket' ||
		!dxcp_can_access($ticket)
	) {
		wp_send_json_error('Unauthorized');
	}

	// 🔑 Make $ticket available to the partial
	ob_start();
	require get_template_directory() . '/portal/dashboard-ticket-panel.php';
	$html = ob_get_clean();

	wp_send_json_success([
		'html' => $html
	]);
}

// Client Ticket Cancellation

add_action('admin_post_dx_cancel_ticket', function () {
	if (!isset($_POST['dx_cancel_ticket_nonce']) ||
		!wp_verify_nonce($_POST['dx_cancel_ticket_nonce'], 'dx_cancel_ticket')) {
		wp_die('Security check failed');
	}

	$ticket_id = (int) $_POST['ticket_id'];
	$ticket = get_post($ticket_id);

	if (
		!$ticket ||
		(int) $ticket->post_author !== (int) get_current_user_id()
	) {
		wp_die('Unauthorized');
	}

	update_post_meta($ticket_id, 'ticket_status', 'cancelled');

	wp_safe_redirect(home_url('/dashboard'));
	exit;
});

// Expose AjaxURL to frontend 

add_action('wp_enqueue_scripts', function () {

	wp_localize_script('dxndre-theme', 'DX_DASHBOARD', [
		'ajax_url' => admin_url('admin-ajax.php'),
		'nonce'    => wp_create_nonce('dx_dashboard'),
	]);
});

// Login/Logout Menu Item

add_filter('wp_nav_menu_items', 'dxndre_client_login_logout_menu', 10, 2);
function dxndre_client_login_logout_menu($items, $args) {

	// Only affect your main menu
	if ($args->theme_location !== 'main-menu') {
		return $items;
	}

	if (is_user_logged_in()) {
		$user = wp_get_current_user();

		// Logout URL (redirect back to homepage or dashboard)
		$logout_url = wp_logout_url(home_url('/'));

		$items .= '
			<li class="menu-item menu-item-client">
				<a href="' . esc_url($logout_url) . '">
					Log out
				</a>
			</li>';
	}

	return $items;
}

// Enqueue Lenis Script (for scooth scrolling)

function dx_enqueue_scripts() {

	// Force module type
	add_filter('script_loader_tag', function ($tag, $handle) {
		if ($handle === 'dx-main') {
			return str_replace('<script ', '<script type="module" ', $tag);
		}
		return $tag;
	}, 10, 2);
}
add_action('wp_enqueue_scripts', 'dx_enqueue_scripts');

// Services Tabs Block shortcode

add_shortcode('services_tabs', function () {

  $services = get_posts([
    'post_type'      => 'service',
    'posts_per_page' => -1,
    'orderby'        => 'menu_order',
    'order'          => 'ASC',
  ]);

  if (!$services) return '';

  ob_start();
  ?>
  <section class="services-tabs d-none d-lg-block">
    <div class="row">
      <div class="col-lg-4">
        <ul class="nav nav-pills flex-column services-nav">
          <?php foreach ($services as $i => $service): ?>
            <button
              class="nav-link <?= $i === 0 ? 'active' : '' ?>"
              data-bs-toggle="pill"
              data-bs-target="#service-<?= $service->ID ?>"
            >
              <?= esc_html(
                get_field('service_title_override', $service->ID)
                ?: $service->post_title
              ); ?>
				<span class="label"></span>
				<span class="tab-progress"></span>
            </button>
          <?php endforeach; ?>
        </ul>
      </div>

      <div class="col-lg-8 tab-content">
        <?php foreach ($services as $i => $service): ?>
          <div class="tab-pane fade <?= $i === 0 ? 'show active' : '' ?>"id="service-<?= $service->ID ?>"style=" --service-bg: url('<?= esc_url(get_the_post_thumbnail_url($service, 'full')); ?>');">
			<?php if (has_post_thumbnail($service)): ?>
				<?= get_the_post_thumbnail($service, 'large', ['class' => 'service-image foreground']); ?>
			<?php endif; ?>
            <h3><?= esc_html($service->post_title); ?></h3>
            <p><?= esc_html(get_field('short_description', $service->ID)); ?></p>
            <a href="<?= get_permalink($service); ?>" class="btn btn-outline-light">
              View Service
            </a>
          </div>
        <?php endforeach; ?>
      </div>
    </div>
  </section>

  <div class="services-mobile d-lg-none">
		<div class="accordion" id="servicesAccordion">

		<?php foreach ($services as $i => $service): ?>
			<div class="accordion-item">

				<h2 class="accordion-header">
				<button class="accordion-button <?= $i !== 0 ? 'collapsed' : '' ?>" data-bs-toggle="collapse" data-bs-target="#service-collapse-<?= $service->ID ?>">
					<?= esc_html(
					get_field('service_title_override', $service->ID)
					?: $service->post_title
					); ?>
				</button>
				</h2>

				<div id="service-collapse-<?= $service->ID ?>" class="accordion-collapse collapse <?= $i === 0 ? 'show' : '' ?>" >
					<div class="accordion-body">

						<?php if (has_post_thumbnail($service)): ?>
						<?= get_the_post_thumbnail($service, 'large', ['class' => 'service-image']); ?>
						<?php endif; ?>

						<div class="text-container">
							<p><?= esc_html(get_field('short_description', $service->ID)); ?></p>

							<a href="<?= get_permalink($service); ?>" class="btn btn-outline-light cta">
							View service
							</a>
						</div>
					</div>
				</div>

			</div>
		<?php endforeach; ?>

		</div>
	</div>
  <?php

  return ob_get_clean();
});

// Getting Project Meta for the listings

function dx_project_meta_shortcode() {
  if ( ! is_singular() && ! in_the_loop() ) {
    return '';
  }

  $project_type   = get_field('project_type');
  $employer       = get_field('employer');
  $client_company = get_field('client_company');
  $year           = get_the_date('Y');

  if ( ! $project_type ) {
    return '';
  }

  // Prefer employer, fallback to client company
  $organisation = $employer ?: $client_company;

  ob_start();
  ?>
  <div class="project-meta">
    <span class="meta-type">
      <?php echo esc_html( strtoupper( $project_type ) ); ?>
    </span>

    <?php if ( $organisation ) : ?>
      <span class="meta-separator">–</span>
      <span class="meta-org">
        <?php echo esc_html( strtoupper( $organisation ) ); ?>
      </span>
    <?php endif; ?>

    <?php if ( $year ) : ?>
      <span class="meta-separator">•</span>
      <span class="meta-year">
        <?php echo esc_html( $year ); ?>
      </span>
    <?php endif; ?>
  </div>
  <?php
  return ob_get_clean();
}
add_shortcode( 'project_meta', 'dx_project_meta_shortcode' );

// Projects Marquee (For Homepage)
add_shortcode('projects_marquee', function () {

  $projects = get_posts([
    'post_type'      => 'project',
    'posts_per_page' => -1,
    'post_status'    => 'publish',
    'orderby'        => 'date',
    'order'          => 'DESC',
  ]);

  if (empty($projects)) {
    return '';
  }

  ob_start(); ?>

  <section class="projects-marquee">
    <div id="projects-track" class="marquee-track">

      <?php foreach ($projects as $project): ?>

        <?php
          // --- PROJECT TYPE (ACF SAFE HANDLING)
          $type_field = get_field('project_type', $project->ID);

          if (is_array($type_field)) {
            $project_type = $type_field['label'] ?? $type_field['value'] ?? '';
          } else {
            $project_type = $type_field;
          }

          $project_type = strtoupper($project_type ?: 'FREELANCE');

          // --- YEAR (fallback-safe)
          $year = get_the_date('Y', $project->ID);
        ?>

        <article class="project-card">
          <a href="<?= esc_url(get_permalink($project)); ?>" class="project-link">

            <figure class="project-media">
              <?= get_the_post_thumbnail(
                $project->ID,
                'large',
                ['loading' => 'lazy']
              ); ?>
            </figure>

            <div class="project-body">
				<div class="project-body-inner">
					<span class="project-meta headline">
					<?= esc_html($project_type); ?> • <?= esc_html($year); ?>
					</span>

					<h3 class="project-title">
					<?= esc_html(get_the_title($project)); ?>
					</h3>



					<span class="project-cta">
					View Case Study →
					</span>
				</div>
            </div>
          </a>
        </article>

      <?php endforeach; ?>

    </div>

    <!-- <div class="marquee-progress"></div> -->
  </section>

  <?php
  return ob_get_clean();
});

// Enabling Local JSON

// Save ACF field groups as JSON in the theme
add_filter('acf/settings/save_json', function () {
    return get_stylesheet_directory() . '/acf-json';
});

// Load ACF field groups from the theme
add_filter('acf/settings/load_json', function ($paths) {
    unset($paths[0]);
    $paths[] = get_stylesheet_directory() . '/acf-json';
    return $paths;
});

// Projects Listing (and filktering ) for the Portfolio page

add_shortcode('projects_archive', 'dx_projects_archive_shortcode');

function dx_projects_archive_shortcode($atts) {
	return dxndre_editorial_projects_archive($atts);
}

/**
 * Gym table shortcode: [dx_gym_table]
 * Pulls from CPT: fitness
 * ACF fields expected:
 * - gym_chain (select)
 * - visited_date (date, stored as Y-m-d)
 * - visit_type (select, David Lloyds only)
 * - score_gym, score_swim, score_spa, score_cafe (select)
 * - notes (textarea)
 */

function dx_render_facility_score($value) {
	$value = is_string($value) ? trim($value) : $value;

	// Default blank to "didnt_use"
	if ($value === '' || $value === null) {
		$value = 'didnt_use';
	}

	// Unavailable
	if ($value === 'unavailable') {
		return '<span class="dx-score is-unavailable"><span class="dx-score-emoji">—</span><span class="dx-score-text">Unavailable</span></span>';
	}

	// Didn’t use
	if ($value === 'didnt_use') {
		return '<span class="dx-score is-didnt-use"><span class="dx-score-emoji">—</span><span class="dx-score-text">Didn’t use</span></span>';
	}

	// Numeric score 0–10
	$score = is_numeric($value) ? (int) $value : null;
	if ($score === null || $score < 0 || $score > 10) {
		return '<span class="dx-score is-didnt-use"><span class="dx-score-emoji">—</span><span class="dx-score-text">Didn’t use</span></span>';
	}

	if ($score === 0) {
		$emoji = '🗑️';
	} elseif ($score >= 1 && $score <= 4) {
		$emoji = '👎🏾';
	} elseif ($score === 5) {
		$emoji = '🤷🏾‍♂️';
	} elseif ($score >= 6 && $score <= 9) {
		$emoji = '👍🏾';
	} elseif ($score === 10) {
		$emoji = '💎';
	} else {
		$emoji = '—';
	}

	return sprintf(
		'<span class="dx-score" data-score="%d"><span class="dx-score-emoji">%s</span><span class="dx-score-text">%d/10</span></span>',
		$score,
		$emoji,
		$score
	);
}

// Keep chain choices available even when an existing ACF group is stored in the database.
add_filter('acf/load_field/key=field_dx_gym_chain', function ($field) {
	$field['choices']['fitnessfirst'] = 'Fitness First';
	$field['choices']['gymbox'] = 'Gymbox';
	$field['choices']['thegymgroup'] = 'The Gym Group';
	return $field;
});

function dx_gym_chain_label($value) {
	$map = [
		'davidlloyds'  => 'David Lloyds',
		'puregym'      => 'PureGym',
		'fitnessfirst' => 'Fitness First',
		'gymbox'       => 'Gymbox',
		'virginactive' => 'Virgin Active',
		'bodyworks'    => 'Bodyworks Gym',
		'thegymgroup'  => 'The Gym Group',
		'other'        => 'Other',
	];
	return $map[$value] ?? ($value ?: '—');
}

function dx_visit_type_label($value) {
	$map = [
		'guest'        => 'Guest',
		'platinum2023' => 'Platinum (Tier 3 Membership)',
		'platinum2025' => 'Platinum (Tier 1 Membership)',
		'diamond'      => 'Diamond (Tier 1 Membership)',
		'didnt_use'    => 'Didn’t use',
	];
	return $map[$value] ?? ($value ?: '—');
}

// Five optional text fields per list keep this compatible with ACF Free.
add_action( 'acf/init', function () {
	if ( ! function_exists( 'acf_add_local_field_group' ) ) {
		return;
	}

	$fields = [];
	// Pair each row so Likes stays on the left and Dislikes on the right.
	for ( $number = 1; $number <= 5; $number++ ) {
		foreach ( [ 'likes' => 'What I Like', 'dislikes' => "What I Don't Like" ] as $list => $label ) {
			$fields[] = [
				'key' => "field_dx_gym_{$list}_{$number}",
				'name' => "gym_{$list}_{$number}",
				'wrapper' => [ 'width' => '50' ],
				'label' => "{$label} — Point {$number}",
				'type' => 'text',
				'required' => 0,
				'instructions' => 'One point per field. Leave blank to omit it from the review.',
			];
		}
	}

	acf_add_local_field_group( [
		'key' => 'group_dx_gym_review_opinions',
		'title' => 'Gym Review — Likes & Dislikes',
		'fields' => $fields,
		'location' => [ [ [ 'param' => 'post_type', 'operator' => '==', 'value' => 'gym-review' ] ] ],
		'menu_order' => 10,
	] );
} );

function dx_gym_review_points( $post_id, $list ) {
	if ( ! in_array( $list, [ 'likes', 'dislikes' ], true ) ) {
		return [];
	}

	$points = [];
	for ( $number = 1; $number <= 5; $number++ ) {
		$value = get_field( "gym_{$list}_{$number}", $post_id );
		if ( is_string( $value ) && trim( $value ) !== '' ) {
			$points[] = trim( $value );
		}
	}
	return $points;
}

// A return visit is a separate review; link it to the original instead of overwriting it.
add_action('acf/init', function () {
 if (!function_exists('acf_add_local_field_group')) return;
 acf_add_local_field_group([
  'key' => 'group_dx_gym_repeat_visit', 'title' => 'Repeat visit',
  'fields' => [[
   'key' => 'field_dx_gym_original_review', 'label' => 'Original branch review',
   'name' => 'gym_original_review', 'type' => 'post_object',
   'post_type' => ['gym-review'], 'post_status' => ['publish'],
   'return_format' => 'id', 'allow_null' => 1, 'multiple' => 0, 'ui' => 1,
   'instructions' => 'For a return visit, select the first review of this exact branch. Leave blank for the first visit. Create a separate review with its own visited date, scores and notes. The latest dated visit sets the league rating.',
  ]],
  'location' => [[['param' => 'post_type', 'operator' => '==', 'value' => 'gym-review']]],
 ]);
});

function dx_gym_visit_root($id) {
 $seen = [];
 $chain = get_field('gym_chain', $id);
 while ($id && !isset($seen[$id])) {
  $seen[$id] = true;
  $parent = (int) get_post_meta($id, 'gym_original_review', true);
  if (!$parent || get_post_type($parent) !== 'gym-review' || get_post_status($parent) !== 'publish' || get_field('gym_chain', $parent) !== $chain) return $id;
  $id = $parent;
 }
 // A malformed cycle still resolves consistently rather than looping indefinitely.
 return min(array_keys($seen));
}

function dx_gym_visit_snapshot($id) {
 $spa_label = get_field('gym_chain', $id) === 'gymbox' ? 'Sauna Facilities' : 'Spa Retreat';
 $fields = ['Gym' => 'score_gym', 'Swimming & Wetside Facilities' => 'score_swim', $spa_label => 'score_spa', (get_field('gym_chain', $id) === 'davidlloyds' ? 'Clubroom' : 'Café / work') => 'score_cafe', 'Cleanliness' => 'cleanliness_maintenance', 'Parking' => 'parking'];
 $scores = [];
 foreach ($fields as $label => $field) $scores[$label] = dx_normalise_facility_score(get_field($field, $id));
 $weighted = array_combine(['gym', 'swim', 'spa', 'cafe', 'clean', 'parking'], array_values($scores));
 $date = strtotime((string) get_field('visited_date', $id));
 return ['date' => $date ? date_i18n('F Y', $date) : 'Date not recorded', 'scores' => $scores,
  'overall' => dx_calc_overall_score($weighted), 'notes' => (string) get_field('notes', $id), 'url' => get_permalink($id)];
}

// Use place coordinates, not the @lat,lng camera centre in Maps URLs.
function dx_gym_map_coordinates($url) {
	$url = rawurldecode(html_entity_decode((string) $url, ENT_QUOTES));
	$pair = [];
	if (preg_match('/!3d(-?[0-9.]+)!4d(-?[0-9.]+)/', $url, $match)) {
		$pair = [$match[1], $match[2]];
	} else {
		parse_str((string) wp_parse_url($url, PHP_URL_QUERY), $query);
		foreach (['query', 'q', 'destination'] as $key) {
			if (isset($query[$key]) && is_string($query[$key]) && preg_match('/^(-?[0-9.]+),\s*(-?[0-9.]+)$/', $query[$key], $match)) {
				$pair = [$match[1], $match[2]];
				break;
			}
		}
	}
	if (count($pair) === 2 && is_numeric($pair[0]) && is_numeric($pair[1]) && abs((float) $pair[0]) <= 90 && abs((float) $pair[1]) <= 180) {
		return ['lat' => (float) $pair[0], 'lng' => (float) $pair[1]];
	}
	return ['lat' => '', 'lng' => ''];
}

/**
 * Build the single-review map from the same saved URL used by the league.
 * The !3d/!4d pair is the establishment, whereas @lat,lng is only the camera.
 * Search-only links stay searches; missing data never silently becomes an area map.
 */
function dx_gym_map_embed($url) {
	$url = html_entity_decode(trim((string) $url), ENT_QUOTES);
	$empty = ['url' => '', 'precision' => 'unavailable', 'label' => ''];
	$host = strtolower((string) wp_parse_url($url, PHP_URL_HOST));
	if (!preg_match('/(^|\.)google\.(com|co\.uk)$/', $host)) return $empty;

	$decoded = rawurldecode($url);
	$path = (string) wp_parse_url($url, PHP_URL_PATH);
	parse_str((string) wp_parse_url($url, PHP_URL_QUERY), $query);
	if (strpos($path, '/maps/embed') === 0 && !empty($query['pb']) && is_string($query['pb'])) {
		return ['url' => $url, 'precision' => 'place', 'label' => ''];
	}

	$coordinates = dx_gym_map_coordinates($url);
	if ($coordinates['lat'] !== '' && $coordinates['lng'] !== '') {
		$point = $coordinates['lat'] . ',' . $coordinates['lng'];
		return ['url' => 'https://www.google.com/maps?q=' . rawurlencode($point) . '&z=16&output=embed', 'precision' => 'coordinates', 'label' => ''];
	}

	foreach (['query_place_id', 'destination_place_id'] as $key) {
		if (!empty($query[$key]) && is_string($query[$key]) && preg_match('/^[A-Za-z0-9_-]+$/', $query[$key])) {
			return ['url' => 'https://www.google.com/maps?q=' . rawurlencode('place_id:' . $query[$key]) . '&output=embed', 'precision' => 'place', 'label' => ''];
		}
	}

	// Some supplied place links (e.g. Colliers Wood) contain a CID but no coordinates.
	// Convert the unsigned hex CID using decimal strings to avoid 64-bit rounding.
	if (preg_match('/!1s0x[0-9a-f]+:0x([0-9a-f]+)/i', $decoded, $match)) {
		$cid = '0';
		foreach (str_split(strtolower($match[1])) as $hex) {
			$carry = hexdec($hex);
			$next = '';
			for ($i = strlen($cid) - 1; $i >= 0; $i--) {
				$value = ((int) $cid[$i]) * 16 + $carry;
				$next = ($value % 10) . $next;
				$carry = intdiv($value, 10);
			}
			$cid = ($carry ? (string) $carry : '') . $next;
		}
		return ['url' => 'https://www.google.com/maps?cid=' . $cid . '&output=embed', 'precision' => 'place', 'label' => ''];
	}

	$search = '';
	foreach (['query', 'q', 'destination'] as $key) {
		if (!empty($query[$key]) && is_string($query[$key])) {
			$search = $query[$key];
			break;
		}
	}
	if (!$search && preg_match('~/maps/(?:place|search)/([^/@]+)~', $path, $match)) {
		$search = urldecode($match[1]);
	}
	if (!$search) return $empty;
	return ['url' => 'https://www.google.com/maps?q=' . rawurlencode($search) . '&z=16&output=embed', 'precision' => 'search', 'label' => $search];
}

function dx_shortcode_gym_table($atts) {
	$atts = shortcode_atts([
		'chain' => '',
		'limit' => -1,
	], $atts, 'dx_gym_table');

	$args = [
		'post_type'      => 'gym-review',
		'posts_per_page' => -1,
		'post_status'    => 'publish',
		'orderby'        => 'date',
		'order'          => 'DESC',
	];

	if (!empty($atts['chain'])) {
		$args['meta_query'] = [
			[
				'key'     => 'gym_chain',
				'value'   => sanitize_text_field($atts['chain']),
				'compare' => '=',
			]
		];
	}

	$q = new WP_Query($args);
 $visit_groups = [];
 foreach ($q->posts as $visit) $visit_groups[dx_gym_visit_root($visit->ID)][] = $visit;
 $visit_histories = [];
 $latest_posts = [];
 foreach ($visit_groups as $visits) {
  usort($visits, function ($a, $b) {
   $a_date = strtotime((string) get_field('visited_date', $a->ID)) ?: 0;
   $b_date = strtotime((string) get_field('visited_date', $b->ID)) ?: 0;
   return ($b_date <=> $a_date) ?: (strcmp($b->post_date, $a->post_date) ?: ($b->ID <=> $a->ID));
  });
  $latest = array_shift($visits);
  $latest_posts[] = $latest;
  $visit_histories[$latest->ID] = array_map(function ($visit) { return dx_gym_visit_snapshot($visit->ID); }, $visits);
 }
 if ((int) $atts['limit'] > 0) $latest_posts = array_slice($latest_posts, 0, (int) $atts['limit']);
 $q->posts = $latest_posts;
 $q->post_count = count($latest_posts);


	$best_dl_score  = null;
	$worst_dl_score = null;
	$best_dl_id     = null;
	$worst_dl_id    = null;

	if ($q->have_posts()) {
		foreach ($q->posts as $post_obj) {
			$post_id = $post_obj->ID;
			$chain   = get_field('gym_chain', $post_id);

			if ($chain !== 'davidlloyds') {
				continue;
			}

			$sGym   = dx_normalise_facility_score(get_field('score_gym', $post_id));
			$sSwim  = dx_normalise_facility_score(get_field('score_swim', $post_id));
			$sSpa   = dx_normalise_facility_score(get_field('score_spa', $post_id));
			$sCafe  = dx_normalise_facility_score(get_field('score_cafe', $post_id));
			$sClean = dx_normalise_facility_score(get_field('cleanliness_maintenance', $post_id));
			$sPark  = dx_normalise_facility_score(get_field('parking', $post_id));

			$overall = dx_calc_overall_score([
				'gym'     => $sGym,
				'swim'    => $sSwim,
				'spa'     => $sSpa,
				'cafe'    => $sCafe,
				'clean'   => $sClean,
				'parking' => $sPark,
			]);

			if ($overall === null) {
				continue;
			}

			if ($best_dl_score === null || $overall > $best_dl_score) {
				$best_dl_score = $overall;
				$best_dl_id    = $post_id;
			}

			if ($worst_dl_score === null || $overall < $worst_dl_score) {
				$worst_dl_score = $overall;
				$worst_dl_id    = $post_id;
			}
		}
	}

	$category_winners = [
		'gym'     => ['score' => null, 'ids' => []],
		'swim'    => ['score' => null, 'ids' => []],
		'spa'     => ['score' => null, 'ids' => []],
		'cafe'    => ['score' => null, 'ids' => []],
		'clean'   => ['score' => null, 'ids' => []],
		'parking' => ['score' => null, 'ids' => []],
	];

	if ($q->have_posts()) {
		foreach ($q->posts as $post_obj) {
			$post_id = $post_obj->ID;

			$scores = [
				'gym'     => dx_normalise_facility_score(get_field('score_gym', $post_id)),
				'swim'    => dx_normalise_facility_score(get_field('score_swim', $post_id)),
				'spa'     => dx_normalise_facility_score(get_field('score_spa', $post_id)),
				'cafe'    => dx_normalise_facility_score(get_field('score_cafe', $post_id)),
				'clean'   => dx_normalise_facility_score(get_field('cleanliness_maintenance', $post_id)),
				'parking' => dx_normalise_facility_score(get_field('parking', $post_id)),
			];

			foreach ($scores as $key => $score) {
				if (!is_numeric($score)) {
					continue;
				}

				// Gymbox's score describes a sauna, not a Spa Retreat.
				if ($key === 'spa' && get_field('gym_chain', $post_id) === 'gymbox') continue;
				if ($category_winners[$key]['score'] === null || $score > $category_winners[$key]['score']) {
					$category_winners[$key]['score'] = $score;
					$category_winners[$key]['ids'] = [$post_id];
				} elseif ($score === $category_winners[$key]['score']) {
					$category_winners[$key]['ids'][] = $post_id;
				}
			}
		}
	}

	$chain_counts = [
		'all'          => 0,
		'davidlloyds'  => 0,
		'puregym'      => 0,
		'fitnessfirst' => 0,
		'gymbox'       => 0,
		'virginactive' => 0,
		'bodyworks'    => 0,
		'thegymgroup'  => 0,
		'other'        => 0,
	];

	if ($q->have_posts()) {
		foreach ($q->posts as $post_obj) {
			$post_id = $post_obj->ID;
			$chain   = get_field('gym_chain', $post_id);

			$chain_counts['all']++;

			if (isset($chain_counts[$chain])) {
				$chain_counts[$chain]++;
			} else {
				$chain_counts['other']++;
			}
		}
	}

	ob_start();

	if (!$q->have_posts()) {
		echo '<p>No gym visits yet.</p>';
		return ob_get_clean();
	}

	echo '<div class="gym-archive" data-gyms-archive>';
	echo '<div class="league-loading" role="status" hidden>
		<p>Loading gym reviews…</p>
		<div class="league-loading-layout" aria-hidden="true">
			<div class="league-loading-rows"><span></span><span></span><span></span><span></span><span></span></div>
			<div class="league-loading-detail"><span></span><span></span><span></span></div>
		</div>
	</div>';
	// Enable the placeholder early, with a fallback if the main bundle fails.
	echo '<script>(function(){
		const archive=document.currentScript.parentElement;
		archive.classList.add("is-loading");
		archive.setAttribute("aria-busy","true");
		archive.querySelector(".league-loading").hidden=false;
		window.setTimeout(function(){
			archive.classList.remove("is-loading");
			archive.removeAttribute("aria-busy");
			archive.querySelector(".league-loading")?.remove();
		},8000);
	})();</script>';


	echo '
		<div class="filter-inputs">
			<div class="gym-search">
				<input type="search" placeholder="Search gyms…" aria-label="Search gyms" data-gym-search />
			</div>

			<div class="gym-filter-buttons">
				<button class="is-active" data-chain="all">All (' . intval($chain_counts['all']) . ')</button>
				<button data-chain="davidlloyds">David Lloyd (' . intval($chain_counts['davidlloyds']) . ')</button>
				<button data-chain="puregym">PureGym (' . intval($chain_counts['puregym']) . ')</button>
				<button data-chain="virginactive">Virgin Active (' . intval($chain_counts['virginactive']) . ')</button>
				<button data-chain="bodyworks">Bodyworks Gym (' . intval($chain_counts['bodyworks']) . ')</button>
				<button data-chain="thegymgroup">The Gym Group (' . intval($chain_counts['thegymgroup']) . ')</button>
				<button data-chain="fitnessfirst">Fitness First (' . intval($chain_counts['fitnessfirst']) . ')</button>
				<button data-chain="gymbox">Gymbox (' . intval($chain_counts['gymbox']) . ')</button>
				<button data-chain="other">Other (' . intval($chain_counts['other']) . ')</button>
			</div>

			<div class="gym-controls">
				<label class="gym-sort">
					<span class="sr-only">Sort</span>
					<select data-gym-sort aria-label="Sort gyms">
						<option value="overall_desc">Best Rated</option>
						<option value="overall_asc">Worst Rated</option>
						<option value="date_desc">Visit date (Recent)</option>
						<option value="date_asc">Visit date (Oldest)</option>
						<option value="az">A–Z</option>
						<option value="za">Z–A</option>
					</select>
				</label>

				<div class="gym-view-toggle" role="group" aria-label="View toggle">
					<button type="button" class="is-active" data-gym-view="cards">Cards</button>
					<button type="button" data-gym-view="list">List</button>
				</div>
			</div>
		</div>

		<h2 class="gyms-state-title">
			Showing <span data-gyms-state-title class="label">All</span> Gyms
		</h2>

		<div class="gyms-empty-state" hidden data-gyms-empty>
			<h3>No Gyms Found</h3>
			<span>Try adjusting your filters or search terms.</span>
		</div>

		<div class="dx-gym-compare-bar" data-gym-compare-bar hidden>
			<div class="dx-gym-compare-bar__summary">
				<strong><span data-gym-compare-count>0</span>/3</strong> gyms selected
			</div>

			<div class="dx-gym-compare-bar__selected" data-gym-compare-selected></div>

			<div class="dx-gym-compare-bar__actions">
				<button type="button" class="dx-gym-compare-bar__btn" data-gym-compare-trigger disabled>
					Compare now
				</button>

				<button type="button" class="dx-gym-compare-bar__btn" data-gym-compare-share disabled>
					Share comparison
				</button>

				<button type="button" class="dx-gym-compare-bar__clear" data-gym-compare-clear disabled>
					Clear
				</button>
			</div>
		</div>

		<div class="dx-gym-compare-share-panel" data-gym-share-panel hidden>
			<input 
				type="text" 
				readonly 
				class="dx-gym-share-input" 
				data-gym-share-input
			/>

			<button type="button" data-gym-share-copy>
				Copy
			</button>

			<button type="button" data-gym-share-close>
				✕
			</button>

			<span class="dx-gym-share-status" data-gym-share-status></span>
		</div>

		<section class="dx-gym-comparison" data-gym-comparison hidden>
			<div class="dx-gym-comparison__header">
				<div>
					<pre class="headline">Comparison</pre>
					<h2>Gym Comparison</h2>
					<p>Compare up to 3 reviewed branches side by side.</p>
				</div>

				<div class="dx-gym-comparison__header-actions">
					<button type="button" class="dx-gym-comparison__share" data-gym-compare-share disabled>
						Share comparison
					</button>
					<button type="button" class="dx-gym-comparison__close" data-gym-compare-close>
						Close
					</button>
				</div>
			</div>

			<div class="dx-gym-comparison__map-wrap">
				<div class="dx-gym-comparison__map" data-gym-comparison-map hidden></div>
			</div>

			<div class="dx-gym-comparison__table-wrap" data-gym-comparison-table></div>
		</section>

	';

	echo '<div class="dx-gyms-grid" data-gyms-grid>';

	while ($q->have_posts()) {
		$q->the_post();

		$post_id   = get_the_ID();
		$branch    = get_the_title();
		$chain_val = get_field('gym_chain');
		$chain_lbl = dx_gym_chain_label($chain_val);

		$date_raw   = get_field('visited_date');
		$visited    = '—';
		$visited_ts = 0;

		if (!empty($date_raw)) {
			$ts = strtotime($date_raw);
			if ($ts) {
				$visited_ts = $ts;
				$visited    = date_i18n('F Y', $ts);
			}
		}

		$visit_type_val = get_field('visit_type');
		$visit_type_lbl = dx_visit_type_label($visit_type_val);

		$sGym   = dx_normalise_facility_score(get_field('score_gym', $post_id));
		$sSwim  = dx_normalise_facility_score(get_field('score_swim', $post_id));
		$sSpa   = dx_normalise_facility_score(get_field('score_spa', $post_id));
		$sCafe  = dx_normalise_facility_score(get_field('score_cafe', $post_id));
		$sClean = dx_normalise_facility_score(get_field('cleanliness_maintenance', $post_id));
		$sPark  = dx_normalise_facility_score(get_field('parking', $post_id));

		$overall = dx_calc_overall_score([
			'gym'     => $sGym,
			'swim'    => $sSwim,
			'spa'     => $sSpa,
			'cafe'    => $sCafe,
			'clean'   => $sClean,
			'parking' => $sPark,
		]);

		$overall_emoji = ($overall === null) ? '—' : dx_score_to_emoji($overall);

		$badge_html = '';

		if ($chain_val === 'davidlloyds' && $overall !== null) {
			$current_id = get_the_ID();

			if ($best_dl_id && $current_id === $best_dl_id) {
				$badge_html = '<span class="dx-badge dx-badge--rank dx-badge--best">🏆 Best Overall</span>';
			} elseif ($worst_dl_id && $current_id === $worst_dl_id) {
				$badge_html = '<span class="dx-badge dx-badge--rank dx-badge--worst">💩 Worst Overall</span>';
			}
		}

		$category_badges = [];

		if (in_array(get_the_ID(), $category_winners['gym']['ids'], true)) {
			$category_badges[] = '<span class="dx-badge dx-badge--category">🏋️ Best Gym</span>';
		}
		if (in_array(get_the_ID(), $category_winners['swim']['ids'], true)) {
			$category_badges[] = '<span class="dx-badge dx-badge--category">🏊 Best Wetside</span>';
		}
		if (in_array(get_the_ID(), $category_winners['spa']['ids'], true)) {
			$category_badges[] = '<span class="dx-badge dx-badge--category">💎 Best Spa</span>';
		}
		if (in_array(get_the_ID(), $category_winners['cafe']['ids'], true)) {
			$category_badges[] = '<span class="dx-badge dx-badge--category">☕ Best Work Area</span>';
		}
		if (in_array(get_the_ID(), $category_winners['clean']['ids'], true)) {
			$category_badges[] = '<span class="dx-badge dx-badge--category">🧼 Cleanest</span>';
		}
		if (in_array(get_the_ID(), $category_winners['parking']['ids'], true)) {
			$category_badges[] = '<span class="dx-badge dx-badge--category">🚗 Best Parking</span>';
		}

		foreach (dx_gym_review_badges(['gym' => $sGym, 'spa' => $sSpa], $overall, $chain_val) as $review_badge) {
			$category_badges[] = '<span class="dx-badge dx-badge--category dx-badge--excellence" data-badge="' . esc_attr($review_badge['key']) . '" title="' . esc_attr($review_badge['criterion']) . '">' . esc_html($review_badge['label']) . '</span>';
		}

		$category_badges_html = implode('', $category_badges);
		$notes                = (string) get_field('notes');
		$location_text        = trim((string) get_field('gym_location'));
		$maps_url             = trim((string) get_field('google_maps_url'));
		$coords               = dx_gym_map_coordinates($maps_url);
		$gym_lat              = $coords['lat'];
		$gym_lng              = $coords['lng'];

		$search_blob = strtolower(trim($branch . ' ' . $chain_lbl . ' ' . $visited . ' ' . $location_text . ' ' . $notes));

		echo '
			<article
				class="dx-gym-card"
				data-gym-card
                data-visit-history="' . esc_attr(wp_json_encode($visit_histories[$post_id] ?? [])) . '"
				data-gym-id="' . esc_attr($post_id) . '"
				data-chain="' . esc_attr($chain_val ?: 'unknown') . '"
				data-chain-label="' . esc_attr($chain_lbl) . '"
				data-search="' . esc_attr($search_blob) . '"
				data-branch="' . esc_attr(strtolower($branch)) . '"
				data-branch-label="' . esc_attr($branch) . '"
				data-maps-url="' . esc_url($maps_url) . '"
				data-featured-image="' . esc_url(get_the_post_thumbnail_url($post_id, 'large') ?: '') . '"
				data-link="' . esc_url(get_permalink()) . '"
				data-visited-ts="' . esc_attr($visited_ts) . '"
				data-visited-label="' . esc_attr($visited) . '"
				data-overall="' . esc_attr($overall !== null ? number_format($overall, 2, '.', '') : -1) . '"
				data-overall-label="' . esc_attr($overall !== null ? number_format($overall * 10, 1, '.', '') . '%' : 'No rating') . '"
				data-score-states="' . esc_attr(wp_json_encode(['gym' => $sGym, 'swim' => $sSwim, 'spa' => $sSpa, 'cafe' => $sCafe, 'clean' => $sClean, 'parking' => $sPark])) . '"
				data-gym-score="' . esc_attr(is_numeric($sGym) ? $sGym : '') . '"
				data-swim-score="' . esc_attr(is_numeric($sSwim) ? $sSwim : '') . '"
				data-spa-score="' . esc_attr(is_numeric($sSpa) ? $sSpa : '') . '"
				data-cafe-score="' . esc_attr(is_numeric($sCafe) ? $sCafe : '') . '"
				data-clean-score="' . esc_attr(is_numeric($sClean) ? $sClean : '') . '"
				data-parking-score="' . esc_attr(is_numeric($sPark) ? $sPark : '') . '"
				data-membership="' . esc_attr($visit_type_lbl ?: '—') . '"
				data-lat="' . esc_attr($gym_lat) . '"
				data-lng="' . esc_attr($gym_lng) . '"
			>

				<div class="dx-gym-card__header">
					<h3 class="dx-gym-card__branch">
						<a href="' . esc_url(get_permalink()) . '">' . esc_html($branch) . '</a>
					</h3>
					' . ($location_text
						? '<div class="dx-gym-card__subtitle">' .
							($maps_url
								? '📍<a href="' . esc_url($maps_url) . '" target="_blank" rel="noopener noreferrer"> ' . esc_html($location_text) . '</a>'
								: ' ' . esc_html($location_text)
							) .
						'</div>'
						: ''
					) . '

					<div class="dx-gym-card__meta">
						<span class="dx-badge dx-badge--chain">' . esc_html($chain_lbl) . '</span>
						<span class="dx-badge dx-badge--date">' . esc_html($visited) . '</span>
						' . $badge_html . '
						' . $category_badges_html . '
						' . (
							$chain_val === 'davidlloyds' && $visit_type_val && $visit_type_val !== 'didnt_use'
							? '<span class="dx-badge dx-badge--membership">' . esc_html($visit_type_lbl) . '</span>'
							: ''
						) . '

						<span class="dx-badge dx-badge--overall ' . esc_attr(dx_overall_score_class($overall)) . '" ' . ($overall !== null ? 'data-score="' . esc_attr(number_format($overall, 1, '.', '')) . '"' : 'data-score="na"') . '>
							<span class="emoji">' . esc_html($overall_emoji) . '</span>
							<span class="text">' . (
								$overall !== null
								? esc_html(number_format($overall * 10, 1, '.', '')) . '%'
								: 'No rating'
							) . '</span>
						</span>
					</div>
				</div>

				<div class="dx-gym-card__actions">
					<button type="button" class="dx-gym-card__compare" data-gym-compare-toggle aria-pressed="false">
						<span class="label-add">Add to compare</span>
						<span class="label-remove">Remove</span>
					</button>
				</div>

				<div class="dx-gym-card__scores">
					' . dx_render_facility_score_block('Gym', get_field('score_gym')) . '
					' . dx_render_facility_score_block('Swimming & Wetside Facilities', get_field('score_swim')) . '
					' . dx_render_facility_score_block($chain_val === 'gymbox' ? 'Sauna Facilities' : 'Spa Retreat', get_field('score_spa')) . '
					' . dx_render_facility_score_block($chain_val === 'davidlloyds' ? 'Clubroom' : 'Café & Work Area', get_field('score_cafe')) . '
					' . dx_render_facility_score_block('Cleanliness & Maintenance', get_field('cleanliness_maintenance')) . '
					' . dx_render_facility_score_block('Parking', get_field('parking')) . '
				</div>

				<div class="dx-notes">
					<button class="dx-notes__toggle" type="button" data-notes-toggle aria-expanded="false">
						Expand Notes
						<span class="chev" aria-hidden="true">▾</span>
					</button>

					<div class="dx-notes__panel" data-notes-panel>
						' . ($notes ? wp_kses_post(nl2br(esc_html($notes))) : '<span class="dx-notes__empty">No notes for this visit.</span>') . '
					</div>
				</div>
			</article>';
	}

	echo '</div>';

	echo '
		<div class="gym-pagination">
			<button type="button" data-gyms-load-more>Load more</button>
		</div>
	';

	echo '</div>';

	return ob_get_clean();
}
add_shortcode('dx_gym_table', 'dx_shortcode_gym_table');

// Score Block Renderer

function dx_score_to_emoji($score) {
	if ($score === null) return '—';

	if ($score == 0) return '🗑️';
	if ($score == 10) return '💎';

	if ($score >= 1 && $score < 5) return '👎🏾';
	if ($score == 5) return '🤷🏾‍♂️';
	if ($score > 5 && $score < 10) return '👍🏾';

	return '👍🏾';
}

function dx_normalise_facility_score($raw) {
	// Zero is an assessed score. Unknown text, booleans and out-of-range values
	// are never converted into a rating or used to award a facility badge.
	$raw = is_string($raw) ? trim($raw) : $raw;
	if ($raw === 'unavailable') return 'unavailable';
	if (!is_numeric($raw)) return null;
	$score = (float) $raw;
	if (!is_finite($score) || $score < 0 || $score > 10) return null;
	return floor($score) === $score ? (int) $score : $score;
}

/** A rating confirms use; a missing rating does not confirm availability. */
function dx_gym_facility_availability($raw) {
	$score = dx_normalise_facility_score($raw);
	if (is_numeric($score)) return 'available';
	return $score === 'unavailable' ? 'unavailable' : 'unknown';
}

/**
 * Absolute review badges shared by the single review and league detail panel.
 * Numeric scores confirm that a facility was present and assessed on that visit.
 * Unavailable / unassessed facilities never qualify, irrespective of overall score.
 */
function dx_gym_review_badges($scores, $overall, $chain = '') {
	$badges = [];
	if (is_numeric($overall) && (float) $overall >= 8.5 && (float) $overall <= 10) {
		$badges[] = ['key' => 'recommended', 'label' => 'Recommended', 'criterion' => 'Overall rating of at least 85%'];
	}
	foreach (['gym' => 'Gym', 'spa' => ($chain === 'gymbox' ? 'Sauna' : 'Spa')] as $key => $label) {
		$score = dx_normalise_facility_score($scores[$key] ?? null);
		if (dx_gym_facility_availability($score) === 'available' && $score >= 9) {
			$badges[] = ['key' => 'excellent-' . $key, 'label' => 'Excellent ' . $label, 'criterion' => $label . ' assessed at ' . $score . '/10 on this visit'];
		}
	}
	return $badges;
}

function dx_overall_score_class($score) {
	if ($score === null || !is_numeric($score)) {
		return 'is-unrated';
	}

	$score = (float) $score;

	if ($score >= 6) {
		return 'is-good';
	}

	if ($score >= 4) {
		return 'is-mid';
	}

	return 'is-bad';
}

function dx_calc_overall_score( $scores ) {

	$weights = [
		'gym'        => 2.0,
		'swim'       => 1.5,
		'spa'        => 2.0,
		'cafe'       => 1.0,
		'clean'      => 2.5,
		'parking'    => 1.0,
	];

	$total_score  = 0;
	$total_weight = 0;

	foreach ($scores as $key => $score) {
		if (!is_numeric($score)) continue;

		$weight = $weights[$key] ?? 1;

		$total_score  += $score * $weight;
		$total_weight += $weight;
	}

	if ($total_weight === 0) return null;

	return round($total_score / $total_weight, 2);
}

function dx_render_facility_score_block($label, $rawScore) {
	$score = dx_normalise_facility_score($rawScore);

	// Unavailable
	if ($score === 'unavailable') {
		return '
		<div class="dx-score-block is-unavailable">
			<div class="dx-score-top">
				<span class="dx-score-label">'.esc_html($label).'</span>
				<span class="dx-score-value">Unavailable</span>
			</div>
			<div class="dx-score-bar" aria-hidden="true"><span style="--pct:0"></span></div>
		</div>';
	}

	// Didn't use (default state)
	if ($score === null) {

		// Custom fallback labels
		$fallback = 'Didn’t use';

		if (strtolower($label) === 'cleanliness' || strtolower($label) === 'cleanliness & maintenance') {
			$fallback = 'Not Assessed';
		}

		return '
		<div class="dx-score-block is-didnt-use">
			<div class="dx-score-top">
				<span class="dx-score-label">'.esc_html($label).'</span>
				<span class="dx-score-value">'.esc_html($fallback).'</span>
			</div>
			<div class="dx-score-bar" aria-hidden="true"><span style="--pct:0"></span></div>
		</div>';
	}

	$emoji = dx_score_to_emoji($score);
	$pct   = $score / 10;

	return '
	<div class="dx-score-block" data-score="'.esc_attr($score).'">
		<div class="dx-score-top">
			<span class="dx-score-label">'.esc_html($label).'</span>
			<span class="dx-score-value">'.esc_html($emoji).' '.esc_html($score).'/10</span>
		</div>
		<div class="dx-score-bar" aria-hidden="true"><span style="--pct:'.esc_attr($pct).'"></span></div>
	</div>';
}

// Enqueue Leaflet for dark maps on the Bus Pages

function dx_enqueue_leaflet_assets() {
	if (!is_singular(['bus-diary-entry', 'gym-review']) && !is_page(['buses', 'photography'])) {
		return;
	}

	wp_enqueue_style(
		'leaflet-css',
		'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
		[],
		'1.9.4'
	);

	wp_enqueue_script(
		'leaflet-js',
		'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
		[],
		'1.9.4',
		true
	);
}
add_action('wp_enqueue_scripts', 'dx_enqueue_leaflet_assets');

/**
 * ==========================
 * BUS DIARY + TFL DEPARTURES
 * ==========================
 */

/**
 * Add these to wp-config.php on local/live:
 *
 * define('DX_TFL_APP_ID', 'your_app_id');
 * define('DX_TFL_APP_KEY', 'your_app_key');
 */

function dx_get_tfl_credentials() {
	return [
		'app_id'  => defined('DX_TFL_APP_ID') ? DX_TFL_APP_ID : '',
		'app_key' => defined('DX_TFL_APP_KEY') ? DX_TFL_APP_KEY : '',
	];
}

function dx_tfl_api_get($path, $query = []) {
	$creds = dx_get_tfl_credentials();

	if (!empty($creds['app_id'])) {
		$query['app_id'] = $creds['app_id'];
	}

	if (!empty($creds['app_key'])) {
		$query['app_key'] = $creds['app_key'];
	}

	$url = 'https://api.tfl.gov.uk' . $path;

	if (!empty($query)) {
		$url = add_query_arg($query, $url);
	}

	$response = wp_remote_get($url, [
		'timeout' => 15,
		'headers' => [
			'Accept' => 'application/json',
		],
	]);

	if (is_wp_error($response)) {
		return $response;
	}

	$code = wp_remote_retrieve_response_code($response);
	$body = wp_remote_retrieve_body($response);
	$data = json_decode($body, true);

	if ($code < 200 || $code >= 300) {
		return new WP_Error(
			'dx_tfl_api_error',
			'TfL API request failed.',
			[
				'status' => $code,
				'body'   => $data,
			]
		);
	}

	return $data;
}

add_action('rest_api_init', function () {

	register_rest_route('dx/v1', '/tfl-nearby-stops', [
		'methods'  => 'GET',
		'callback' => 'dx_rest_tfl_nearby_stops',
		'permission_callback' => '__return_true',
		'args' => [
			'lat' => [
				'required' => true,
				'type'     => 'number',
			],
			'lng' => [
				'required' => true,
				'type'     => 'number',
			],
			'radius' => [
				'required' => false,
				'type'     => 'integer',
				'default'  => 500,
			],
		],
	]);

	register_rest_route('dx/v1', '/tfl-stop-arrivals', [
		'methods'  => 'GET',
		'callback' => 'dx_rest_tfl_stop_arrivals',
		'permission_callback' => '__return_true',
		'args' => [
			'stop_id' => [
				'required' => true,
				'type'     => 'string',
			],
		],
	]);
});

function dx_rest_tfl_nearby_stops(WP_REST_Request $request) {
	$lat    = (float) $request->get_param('lat');
	$lng    = (float) $request->get_param('lng');
	$radius = (int) $request->get_param('radius');

	/**
	 * StopPoint endpoint with lat/lon search.
	 * We keep it focused on bus stops.
	 */
	$data = dx_tfl_api_get('/StopPoint', [
		'lat'          => $lat,
		'lon'          => $lng,
		'stopTypes'    => 'NaptanPublicBusCoachTram',
		'modes'        => 'bus',
		'radius'       => $radius,
		'useStopPointHierarchy' => 'false',
	]);

	if (is_wp_error($data)) {
		return new WP_REST_Response([
			'success' => false,
			'message' => $data->get_error_message(),
			'error'   => $data->get_error_data(),
		], 500);
	}

	$results = [];

	if (!empty($data['stopPoints']) && is_array($data['stopPoints'])) {
		foreach ($data['stopPoints'] as $stop) {
			$results[] = [
				'id'          => $stop['id'] ?? '',
				'name'        => $stop['commonName'] ?? '',
				'distance'    => isset($stop['distance']) ? round((float) $stop['distance']) : null,
				'lat'         => $stop['lat'] ?? null,
				'lon'         => $stop['lon'] ?? null,
				'indicator'   => $stop['indicator'] ?? '',
				'smsCode'     => $stop['smsCode'] ?? '',
				'lines'       => !empty($stop['lines']) ? wp_list_pluck($stop['lines'], 'name') : [],
			];
		}
	}

	usort($results, function ($a, $b) {
		return ($a['distance'] ?? 999999) <=> ($b['distance'] ?? 999999);
	});

	return new WP_REST_Response([
		'success' => true,
		'stops'   => array_slice($results, 0, 5),
	], 200);
}

function dx_rest_tfl_stop_arrivals(WP_REST_Request $request) {
	$stop_id = sanitize_text_field($request->get_param('stop_id'));

	$data = dx_tfl_api_get('/StopPoint/' . rawurlencode($stop_id) . '/Arrivals');

	if (is_wp_error($data)) {
		return new WP_REST_Response([
			'success' => false,
			'message' => $data->get_error_message(),
			'error'   => $data->get_error_data(),
		], 500);
	}

	$arrivals = [];

	if (is_array($data)) {
		foreach ($data as $item) {
			$arrivals[] = [
				'lineName'           => $item['lineName'] ?? '',
				'destinationName'    => $item['destinationName'] ?? '',
				'timeToStation'      => isset($item['timeToStation']) ? (int) $item['timeToStation'] : null,
				'expectedArrival'    => $item['expectedArrival'] ?? '',
				'vehicleId'          => $item['vehicleId'] ?? '',
				'currentLocation'    => $item['currentLocation'] ?? '',
				'towards'            => $item['towards'] ?? '',
			];
		}
	}

	usort($arrivals, function ($a, $b) {
		return ($a['timeToStation'] ?? 999999) <=> ($b['timeToStation'] ?? 999999);
	});

	return new WP_REST_Response([
		'success'  => true,
		'arrivals' => array_slice($arrivals, 0, 10),
	], 200);
}

function dx_bus_diary_enqueue_assets() {
	if (!is_singular('bus-diary-entry') && !is_page(['buses', 'photography'])) {
		return;
	}

	wp_localize_script('dxndre-theme', 'DX_BUS_DIARY', [
		'rest_url' => esc_url_raw(rest_url('dx/v1/')),
		'nonce'    => wp_create_nonce('wp_rest'),
	]);
}
add_action('wp_enqueue_scripts', 'dx_bus_diary_enqueue_assets', 20);

// Calendly Popup Widget

function dx_enqueue_calendly_widget() {
	if ( ! is_page( 'book-a-call' ) ) {
		return;
	}

	wp_enqueue_style(
		'calendly-widget-css',
		'https://assets.calendly.com/assets/external/widget.css',
		[],
		null
	);

	wp_enqueue_script(
		'calendly-widget-js',
		'https://assets.calendly.com/assets/external/widget.js',
		[],
		null,
		true
	);
}
add_action( 'wp_enqueue_scripts', 'dx_enqueue_calendly_widget' );

// Need for Speed Style Bus Journeys Archive
function dx_shortcode_bus_journeys_archive() {
    $journeys = new WP_Query([
        'post_type'      => 'bus-diary-entry',
        'posts_per_page' => -1,
        'post_status'    => 'publish',
        'orderby'        => 'menu_order',
        'order'          => 'ASC',
    ]);

    if (!$journeys->have_posts()) {
        return '<p>No bus journeys found.</p>';
    }

    ob_start();
    ?>
    <section class="bus-nfs-archive" data-bus-nfs>
        <div class="bus-nfs-archive__topbar">
            <span>Select Journey</span>
            <span>Bus Journeys</span>
        </div>

        <div class="bus-nfs-archive__slides">
            <?php
            $index = 0;
            while ($journeys->have_posts()) :
                $journeys->the_post();
                $post_id = get_the_ID();

                $route       = get_field('primary_route', $post_id) ?: '—';
                $operator    = get_field('operator', $post_id) ?: 'Unknown Operator';
                $destination = get_field('journey_end_name', $post_id) ?: '';
                $start       = get_field('journey_start_name', $post_id) ?: '';
                $mood        = get_field('mood_label', $post_id) ?: 'Journey';
                $time        = get_field('time_of_day', $post_id) ?: '—';
                $spotify     = get_field('spotify_url', $post_id);

                $bus_used = get_field('bus_used', $post_id);
                $bus_id   = $bus_used ? (is_object($bus_used) ? $bus_used->ID : (int) $bus_used) : 0;

                $bus_model    = $bus_id ? (get_field('bus_model', $bus_id) ?: get_the_title($bus_id)) : 'Bus not linked';
                $fleet_number = $bus_id ? (get_field('fleet_number', $bus_id) ?: '—') : '—';
                $engine_type  = $bus_id ? (get_field('engine_type', $bus_id) ?: '—') : '—';
                $capacity     = $bus_id ? (get_field('capacity', $bus_id) ?: '—') : '—';
                $rarity       = $bus_id ? (get_field('rarity', $bus_id) ?: 'Standard') : '—';
                $bus_link     = $bus_id ? get_permalink($bus_id) : '';

                $image_url = has_post_thumbnail($post_id) ? get_the_post_thumbnail_url($post_id, 'full') : '';
                ?>
                <article
                    class="bus-nfs-slide <?php echo $index === 0 ? 'is-active' : ''; ?>"
                    data-bus-slide
                    data-index="<?php echo esc_attr($index); ?>"
                >
                    <?php if ($image_url) : ?>
                        <img
                            src="<?php echo esc_url($image_url); ?>"
                            alt="<?php echo esc_attr(get_the_title()); ?>"
                            class="bus-nfs-slide__image"
                        >
                    <?php endif; ?>

                    <div class="bus-nfs-slide__shade"></div>

                    <div class="bus-nfs-slide__content">
                        <div class="bus-nfs-slide__identity">
                            <span class="bus-nfs-slide__operator">
                                <?php echo esc_html($operator); ?> · <?php echo esc_html($mood); ?>
                            </span>
                            <h2>
                                <?php echo esc_html($route); ?>
                            </h2>
                            <p>
                                <?php echo esc_html($start && $destination ? $start . ' → ' . $destination : $destination); ?>
                            </p>
                        </div>
                        <div class="bus-nfs-slide__specs">
                            <h3><?php echo esc_html($bus_model); ?></h3>
                            <ul>
                                <li><span>Fleet No.</span><strong><?php echo esc_html($fleet_number); ?></strong></li>
                                <li><span>Time</span><strong><?php echo esc_html(ucwords(str_replace('_', ' ', $time))); ?></strong></li>
                                <li><span>Capacity</span><strong><?php echo esc_html($capacity); ?></strong></li>
                                <li><span>Powertrain</span><strong><?php echo esc_html($engine_type); ?></strong></li>
                                <li><span>Rarity</span><strong><?php echo esc_html($rarity); ?></strong></li>
                            </ul>
                            <div class="bus-nfs-slide__actions">
                                <a href="<?php the_permalink(); ?>" class="bus-nfs-slide__cta">
                                    View Journey
                                    <i class="fa-solid fa-arrow-right"></i>
                                </a>
                                <?php if ($bus_link) : ?>
                                    <a href="<?php echo esc_url($bus_link); ?>" class="bus-nfs-slide__cta">
                                        View Bus Specs
                                        <i class="fa-solid fa-arrow-right"></i>
                                    </a>
                                <?php endif; ?>
                                <?php if ($spotify) : ?>
                                    <a href="<?php echo esc_url($spotify); ?>" class="bus-nfs-slide__cta" target="_blank" rel="noopener noreferrer">
                                        Soundtrack
                                        <i class="fa-brands fa-spotify"></i>
                                    </a>
                                <?php endif; ?>
                            </div>
                        </div>
                    </div>
                </article>
                <?php
                $index++;
            endwhile;
            wp_reset_postdata();
            ?>
        </div>
        <div class="bus-nfs-archive__nav">
            <button type="button" data-bus-prev>
                <i class="fa-solid fa-chevron-left"></i>
            </button>
            <span>
                <strong data-bus-current>01</strong>
                /
                <span data-bus-total><?php echo esc_html(str_pad($index, 2, '0', STR_PAD_LEFT)); ?></span>
            </span>
            <button type="button" data-bus-next>
                <i class="fa-solid fa-chevron-right"></i>
            </button>
        </div>
    </section>
    <?php
    return ob_get_clean();
}
add_shortcode('bus_nfs_archive', 'dx_shortcode_bus_journeys_archive');
add_shortcode('bus_journeys_archive', 'dx_shortcode_bus_journeys_archive');
// Make featured images available in the gym review editor.
add_action('init', function () {
	add_post_type_support('gym-review', 'thumbnail');
}, 100);

// Services page card presentation.
require_once __DIR__ . '/inc/services-cards.php';

// Editorial portfolio and editor-selected featured project.
require_once get_template_directory() . '/inc/portfolio-editorial.php';

// Guided project enquiry flow.
require_once get_template_directory() . '/inc/project-enquiry.php';

// Best-match search experience.
require_once get_template_directory() . '/inc/search-experience.php';

// Editorial CV page and recruiter entry point.
require_once get_template_directory() . '/inc/cv-experience.php';

require_once get_stylesheet_directory() . '/inc/fitness-experience.php';

require_once get_stylesheet_directory() . '/inc/site-polish.php';



add_action('wp_footer', function () {
    $urls = array_values(array_filter(array_map(function($id){ return wp_get_attachment_image_url($id, 'large'); }, [1694,1698,1696,1692,1690,1688,1686])));
    echo '<script type="application/json" id="dx-promo-images">'.wp_json_encode($urls, JSON_HEX_TAG | JSON_HEX_AMP).'</script>';
});

// Footer routes open the matching shared Hire Me dialog.
add_filter('nav_menu_link_attributes', function ($atts, $item, $args) {
    if (($args->theme_location ?? '') === 'footer_contact' && in_array(html_entity_decode($item->title), ['For Employers & Recruiters', 'For Clients'], true)) {
        $target = html_entity_decode($item->title) === 'For Clients' ? '#clientModal' : '#recruiterModal';
        $atts['href'] = $target;
        $atts['data-bs-toggle'] = 'modal';
        $atts['data-bs-target'] = $target;
        $atts['aria-haspopup'] = 'dialog';
    }
    return $atts;
}, 20, 3);

add_filter('wp_nav_menu_objects', function($items, $args) {
    if (($args->theme_location ?? '') !== 'footer_work') return $items;
    $links = [['Portfolio','/portfolio/'], ['Selected Case Study','/project/revive-sports-therapy/'], ['My CV','/cv/'], ['Start a Project','/start-a-project/']];
    foreach (array_values($items) as $index => $item) {
        if (isset($links[$index])) { $item->title=$links[$index][0]; $item->url=home_url($links[$index][1]); }
    }
    return $items;
}, 20, 2);

// Retire the old photography enquiry URL while retaining the Contact page.
add_action('template_redirect', function () {
    if (untrailingslashit(wp_parse_url(wp_unslash($_SERVER['REQUEST_URI'] ?? ''), PHP_URL_PATH)) === untrailingslashit(wp_parse_url(home_url('/contact/'), PHP_URL_PATH)) && isset($_GET['service']) && sanitize_key(wp_unslash($_GET['service'])) === 'photography') {
        wp_safe_redirect(home_url('/service/photography/'), 301);
        exit;
    }
}, 5);

add_filter('wp_nav_menu_items', function($items, $args) {
    if (($args->theme_location ?? '') === 'footer_contact') $items .= '<li class="menu-item"><a href="'.esc_url(home_url('/e-business-card/')).'">E-Business Card</a></li>';
    return $items;
}, 30, 2);

require_once __DIR__ . "/inc/post-launch.php";

require_once get_template_directory() . '/inc/recruiter-room.php';

// Keep the upcoming fitness offering in the footer, outside the main menu for now.
add_filter('wp_nav_menu_objects', function ($items, $args) {
    if (($args->theme_location ?? '') !== 'main-menu') return $items;
    return array_values(array_filter($items, function ($item) {
        return untrailingslashit((string) wp_parse_url($item->url, PHP_URL_PATH)) !== '/n118-fitness';
    }));
}, 20, 2);

// Shared FAQ content and non-visual search metadata.
require_once get_template_directory() . '/inc/faq.php';
require_once get_template_directory() . '/inc/seo.php';

require_once get_template_directory() . '/inc/instagram.php';

require_once get_template_directory() . '/inc/photography-outro.php';

require_once get_template_directory() . '/inc/london-sun.php';
require_once __DIR__ . '/inc/oct27-weather.php';

// Private client workspace: records, billing, collaboration and presentation.
require_once __DIR__.'/inc/client-portal/core.php';
require_once __DIR__.'/inc/client-portal/billing.php';
require_once __DIR__.'/inc/client-portal/collaboration.php';
require_once __DIR__.'/inc/client-portal/help.php';
require_once __DIR__.'/inc/client-portal/render.php';
require_once __DIR__.'/inc/client-portal/admin.php';
require_once __DIR__.'/inc/client-portal/business.php';
require_once __DIR__.'/inc/client-portal/business-finance.php';

add_filter('show_admin_bar', function($show) { return is_page(['dashboard','client-dashboard']) ? false : $show; });
add_filter('pre_get_document_title', function($title) { return is_page(['dashboard','client-dashboard']) ? 'Your client space – DXNDRE' : $title; }, 100);

add_filter('private_title_format', function($format) { return is_page(['dashboard','client-dashboard']) ? '%s' : $format; });

// Every completed WordPress logout lands on the designed signed-out page.
function dx_signout_page_redirect( $redirect, $requested, $user ) {
	return home_url( '/logout/' );
}
add_filter( 'logout_redirect', 'dx_signout_page_redirect', 20, 3 );

require_once __DIR__ . '/inc/oct29-public.php';

require_once get_template_directory() . '/inc/bus-polls.php';

require_once get_template_directory() . '/inc/bus-journey-pins.php';

require_once get_template_directory() . '/inc/gym-dashboard.php';

require_once get_theme_file_path( '/inc/dx-command.php' );

add_action( 'init', function () {
	register_post_type( 'logitdown', array(
		'labels' => array( 'name' => 'LogItDown', 'singular_name' => 'LogItDown' ),
		'public' => false,
		'show_ui' => true,
		'exclude_from_search' => true,
		'map_meta_cap' => true,
		'menu_icon' => 'dashicons-smartphone',
		'supports' => array( 'title', 'editor', 'thumbnail', 'revisions' ),
	) );
} );

add_filter( 'the_content', function ( $content ) {
	if ( is_page( 'portfolio' ) && in_the_loop() && is_main_query() && get_page_by_path( 'apps' ) ) {
		$content .= '<section class="dx-app-entry" aria-labelledby="portfolio-apps-title"><div class="dx-app-entry__inner container"><div><h2 id="portfolio-apps-title">Apps</h2><p>A new app is in development.</p><a class="dx-cta dx-cta--outline" href="' . esc_url( home_url( '/apps/' ) ) . '">Coming soon <span aria-hidden="true">↗︎</span></a></div><div class="dx-app-teaser__art" aria-hidden="true"><span></span><span></span><span></span></div></div></section>';
	}
	return $content;
}, 25 );

require_once get_template_directory() . '/inc/journey-engine.php';

require_once get_theme_file_path("inc/contact-protection.php");

require_once get_theme_file_path("inc/gallery-loading.php");
