<?php

use Kubio\Core\Arr;
use Kubio\AssetsDependencyInjector;
use Kubio\Core\LodashBasic;
use Kubio\Core\Utils;
use Kubio\Flags;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function kubio_is_kubio_editor_page() {
	global $pagenow;

	$is = false;
	if ( substr( $pagenow, 0, -4 ) === 'admin' ) {

		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- which admin page is loading, only read to route the request
		$page = isset( $_GET['page'] ) ? sanitize_key( wp_unslash( $_GET['page'] ) ) : false;

		if ( $page === 'kubio' ) {
			$is = true;
		}
	}

	return apply_filters( 'kubio/is_kubio_editor_page', $is );
}

function kubio_edit_site_get_first_post_id( $loaded_id ) {
	if ( ! $loaded_id ) {
		$ids = get_posts(
			array(
				'post_type'      => 'page',
				'posts_per_page' => 1,
				'fields'         => 'ids',
				'orderby'        => 'date',
				'order'          => 'ASC',
			)
		);

		if ( ! empty( $ids ) ) {
			$loaded_id = $ids[0];
		}
	}

	if ( ! $loaded_id ) {
		$ids = get_posts(
			array(
				'post_type'      => 'post',
				'posts_per_page' => 1,
				'fields'         => 'ids',
			)
		);

		if ( ! empty( $ids ) ) {
			$loaded_id = $ids[0];
		}
	}
	return $loaded_id;
}
//this should also treat the template parts case. But at the moment you can't preview template parts but if will in the future
//the logic should work the same
function kubio_edit_site_get_template_id( $loaded_id, $postType ) {

	$parts = explode( '//', $loaded_id );
	if ( count( $parts ) !== 2 ) {
		return null;
	}
	$templateName = $parts[1];
	$query        = array(
		'name'           => $templateName,
		'post_type'      => $postType,
		'fields'         => 'ids',
		'post_status'    => 'publish',
		'posts_per_page' => 1,
	);
	$ids          = get_posts( $query );
	$resultPostId = null;
	if ( ! empty( $ids ) ) {
		$resultPostId = $ids[0];
	}
	return $resultPostId;
}
/**
 * Whether the postId of the Kubio editor URL names something the editor can open: a post of the postType that exists,
 * is not in the trash and the user can edit, or a template / template part that exists.
 *
 * @param string|int  $post_id   The postId query arg.
 * @param string|null $post_type The postType query arg.
 *
 * @return bool
 */
function kubio_edit_site_is_openable_post_id( $post_id, $post_type ) {
	if ( is_numeric( $post_id ) ) {
		$post = get_post( intval( $post_id ) );

		// a post of another type opens an empty builder too ( after a reset, id 8 was a page and is now a template )
		return $post instanceof WP_Post
			&& ( ! $post_type || $post->post_type === $post_type )
			&& ! in_array( $post->post_status, array( 'trash', 'auto-draft' ), true )
			&& current_user_can( 'edit_post', $post->ID );
	}

	if ( ! $post_type ) {
		return false;
	}

	$template = kubio_get_block_template( $post_id, $post_type );

	return $template && ! is_wp_error( $template );
}

/**
 * A Kubio editor link to a post that is gone ( a link kept from before a site reset or an import, a trashed page ) opens
 * an empty builder: send it to the editor's default instead ( the front page, or the index template when the front page
 * shows the latest posts ), so the address bar names what the editor shows.
 *
 * @return void
 */
function kubio_edit_site_redirect_missing_post() {
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended
	$raw_post_id = isset( $_GET['postId'] ) ? sanitize_text_field( wp_unslash( $_GET['postId'] ) ) : '';

	if ( $raw_post_id === '' ) {
		return;
	}

	// a post ID or a template ID ( theme//slug ): anything else opens nothing
	$post_id = kubio_sanitize_editor_post_id( $raw_post_id );

	// phpcs:ignore WordPress.Security.NonceVerification.Recommended
	$post_type = isset( $_GET['postType'] ) ? sanitize_key( wp_unslash( $_GET['postType'] ) ) : null;

	if ( null !== $post_id && kubio_edit_site_is_openable_post_id( $post_id, $post_type ) ) {
		return;
	}

	wp_safe_redirect( Utils::kubioGetEditorURL() );
	exit;
}

add_action( 'load-toplevel_page_kubio', 'kubio_edit_site_redirect_missing_post' );

function kubio_edit_site_get_edited_entity() {
	$pag_on_front = intval( get_option( 'page_on_front' ) );

	// phpcs:ignore WordPress.Security.NonceVerification.Recommended
	$loaded_id = isset( $_GET['postId'] ) ? absint( $_GET['postId'] ) : $pag_on_front;

	// phpcs:ignore WordPress.Security.NonceVerification.Recommended
	$post_type = isset( $_GET['postType'] ) ? sanitize_key( wp_unslash( $_GET['postType'] ) ) : null;

	if ( ! post_type_exists( $post_type ) || ! is_numeric( $loaded_id ) ) {
		return array();
	}

	//when you have latest post set as your home page and you enter the builder without the post id the loaded_id will be 0
	//in this case we'll load the index template
	if ( $loaded_id === 0 ) {
		$themeName       = get_stylesheet();
		$indexTemplateId = strtr( ':theme//index', array( ':theme' => $themeName ) );
		$loaded_id       = $indexTemplateId;
		$post_type       = 'wp_template';
	}

	$templatePostId = null;
	if ( ! ! $loaded_id && ! is_numeric( $loaded_id ) ) {
		$templatePostId = $loaded_id;
		$loaded_id      = kubio_edit_site_get_template_id( $loaded_id, $post_type );
	}
	if ( ! $loaded_id || ! is_numeric( $loaded_id ) ) {
		$loaded_id = kubio_edit_site_get_first_post_id( $loaded_id );
	}

	if ( $loaded_id ) {
		$entity = get_post( $loaded_id );

		return array(
			'path'    => get_permalink( $loaded_id ),
			'context' => array(
				'postType'  => $entity ? $entity->post_type : '',
				'postId'    => $templatePostId ? $templatePostId : $loaded_id,
				'query'     => '',
				'postTitle' => $entity ? $entity->post_title : '',
				'title'     => $entity ? $entity->post_title : '',
			),
			'slug'    => $entity ? $entity->post_name : '',
			'label'   => $entity ? $entity->post_title : '',
		);
	}

	return array();
}


function kubio_get_patterns_categories() {
	return array(
		array(
			'label' => __( 'Hero accent', 'kubio' ),
			'name'  => 'kubio-content/hero accent',
		),

		array(
			'label' => __( 'About', 'kubio' ),
			'name'  => 'kubio-content/about',
		),

		array(
			'label' => __( 'Features', 'kubio' ),
			'name'  => 'kubio-content/features',
		),

		array(
			'label' => __( 'Content', 'kubio' ),
			'name'  => 'kubio-content/content',
		),

		array(
			'label' => __( 'Call to action', 'kubio' ),
			'name'  => 'kubio-content/cta',
		),
		array(
			'label' => __( 'Blog', 'kubio' ),
			'name'  => 'kubio-content/blog',
		),

		array(
			'label' => __( 'Counters', 'kubio' ),
			'name'  => 'kubio-content/counters',
		),

		array(
			'label' => __( 'Portfolio', 'kubio' ),
			'name'  => 'kubio-content/portfolio',
		),

		array(
			'label' => __( 'Photo gallery', 'kubio' ),
			'name'  => 'kubio-content/photo gallery',
		),

		array(
			'label' => __( 'Testimonials', 'kubio' ),
			'name'  => 'kubio-content/testimonials',
		),

		array(
			'label' => __( 'Clients', 'kubio' ),
			'name'  => 'kubio-content/clients',
		),

		array(
			'label' => __( 'Team', 'kubio' ),
			'name'  => 'kubio-content/team',
		),

		array(
			'label' => __( 'Contact', 'kubio' ),
			'name'  => 'kubio-content/contact',
		),

		array(
			'label' => __( 'F.A.Q.', 'kubio' ),
			'name'  => 'kubio-content/f.a.q.',
		),

		array(
			'label' => __( 'Pricing', 'kubio' ),
			'name'  => 'kubio-content/pricing',
		),
		array(
			'label' => __( 'Inner Headers', 'kubio' ),
			'name'  => 'kubio-header/inner headers',
		),

		array(
			'label' => __( 'Headers', 'kubio' ),
			'name'  => 'kubio-header/headers',
		),

		array(
			'label' => __( 'Footers', 'kubio' ),
			'name'  => 'kubio-footer/footers',
		),
	);
}

function kubio_get_editor_style( $get_css = false, $skiped_handlers = array() ) {

		$style_handles = array(
			'kubio-editor',
			'kubio-controls',
			'kubio-utils',
			'kubio-format-library',
			'kubio-pro',
			'kubio-block-library-editor',
			'kubio-third-party-blocks',
			'kubio-icons',
		);

		if ( kubio_wpml_is_active() ) {
			$styles_to_copy = array(
				'legacy-dropdown',
				'legacy-dropdown-click',
				'legacy-list-horizontal',
				'legacy-list-vertical',
				'legacy-post-translations',
				'menu-item',
			);

			foreach ( $styles_to_copy as $style ) {
				$style_handles[] = "kubio-copy-of-wpml-{$style}";
			}
		}

		$style_handles = apply_filters( 'kubio/kubio_get_editor_style/style_handles', $style_handles );

		$wp_styles = wp_styles();
		foreach ( array_keys( $wp_styles->registered ) as $handle ) {
			if ( strpos( $handle, AssetsDependencyInjector::KUBIO_DEPENENCY_PREFIX ) === 0 ) {
				$style_handles[] = $handle;
			}
		}

		foreach ( $skiped_handlers as $index => $handler ) {
			$handler                   = preg_replace( '#(.*?)-inline-css$#', '$1', $handler );
			$handler                   = preg_replace( '#(.*?)-css$#', '$1', $handler );
			$skiped_handlers[ $index ] = $handler;
		}

		$skiped_handlers = array_unique( $skiped_handlers );
		$style_handles   = array_diff( $style_handles, $skiped_handlers );

		$block_registry = WP_Block_Type_Registry::get_instance();

		foreach ( $block_registry->get_all_registered() as $block_type ) {
			if ( ! empty( $block_type->style ) ) {
				$style_handles[] = $block_type->style;
			}

			if ( ! empty( $block_type->editor_style ) ) {
				$style_handles[] = $block_type->editor_style;
			}
		}

		$style_handles = Arr::flatten( $style_handles );
		$style_handles = array_values( array_unique( $style_handles ) );
		$done          = wp_styles()->done;
		ob_start();
		wp_styles()->done = $skiped_handlers;
		wp_styles()->do_items( $style_handles );
		wp_styles()->done = $done;

		$style = ob_get_clean();

		if ( $get_css ) {
			$style = preg_replace( "#<link(.*)href='(.*?)'(.*)/>#", '@import url($2);', $style );
			$style = preg_replace( '#<style(.*)>#', '', $style );
			$style = preg_replace( '#</style>#', '', $style );
		}

		return trim( $style );
}

function kubio_enqueue_editor_page_assets() {
		// Editor default styles
		wp_enqueue_media();
		wp_enqueue_style( 'wp-block-editor' );
		wp_enqueue_style( 'wp-format-library' );
		wp_enqueue_style( 'kubio-format-library' );
		wp_enqueue_script( 'kubio-editor' );
		wp_enqueue_script( 'kubio-block-library' );
		wp_enqueue_style( 'kubio-admin-panel' );
		wp_enqueue_style( 'kubio-ai' );

		wp_enqueue_style( 'kubio-editor' );
		wp_enqueue_style( 'kubio-icons' );
		wp_enqueue_style( 'kubio-advanced-panel' );
		wp_enqueue_style( 'kubio-block-library-editor' );
		wp_enqueue_style( 'kubio-controls' );
		wp_enqueue_style( 'kubio-utils' );
		wp_enqueue_style( 'kubio-scripts' );
		wp_enqueue_style( 'kubio-wp-global-styles' );
		// the kubio editor look, after the base styles
		wp_enqueue_style( 'kubio-editor-style' );
}



function kubio_edit_site_get_settings() {
	$max_upload_size = wp_max_upload_size();
	if ( ! $max_upload_size ) {
		$max_upload_size = 0;
	}

	// This filter is documented in wp-admin/includes/media.php.
	// This filter is documented in wp-admin/includes/media.php.
	$image_size_names      = apply_filters(
		// phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- core filter, as core's editor applies it
		'image_size_names_choose',
		array(
			'thumbnail' => __( 'Thumbnail', 'kubio' ),
			'medium'    => __( 'Medium', 'kubio' ),
			'large'     => __( 'Large', 'kubio' ),
			'full'      => __( 'Original Size', 'kubio' ),
		)
	);
	$available_image_sizes = array();
	foreach ( $image_size_names as $image_size_slug => $image_size_name ) {
		$available_image_sizes[] = array(
			'slug' => $image_size_slug,
			'name' => $image_size_name,
		);
	}

	if ( function_exists( '_register_core_block_patterns_and_categories' ) ) {
		_register_core_block_patterns_and_categories();
	}

	// Remote ( directory / featured ) patterns are not loaded here, the block patterns REST endpoint loads them
	// when the editor requests patterns, and the editor settings do not include them.

	global $wp_version;
	$block_editor_context = new WP_Block_Editor_Context( array( 'name' => 'core/edit-site' ) );
	$settings             = array_merge(
		get_default_block_editor_settings(),
		array(
			'alignWide'                            => true, //get_theme_support( 'align-wide' ),
			'siteUrl'                              => site_url( '/' ),
			'postsPerPage'                         => get_option( 'posts_per_page' ),
			'defaultTemplateTypes'                 => kubio_get_indexed_default_template_types(),
			'__experimentalBlockPatterns'          => array(),
			'__experimentalBlockPatternCategories' => array_merge(
				WP_Block_Pattern_Categories_Registry::get_instance()->get_all_registered(),
				kubio_get_patterns_categories()
			),
			'imageSizes'                           => $available_image_sizes,
			'isRTL'                                => is_rtl(),
			'maxUploadFileSize'                    => $max_upload_size,

			'wpVersion'                            => preg_replace( '/([0-9]+).([0-9]+).*/', '$1.$2', $wp_version ),
		)
	);

	if ( function_exists( 'get_block_editor_settings' ) && class_exists( '\WP_Block_Editor_Context' ) ) {
		$settings = get_block_editor_settings( $settings, $block_editor_context );
	}

	$settings['state'] = array(
		'entity' => kubio_edit_site_get_edited_entity(),
	);

	$settings['kubioPrimaryMenuLocation'] = apply_filters(
		'kubio/primary_menu_location',
		'header-menu'
	);

	$settings['isKubioTheme'] = kubio_theme_has_kubio_block_support();

	$settings['supportsTemplateMode'] = kubio_theme_has_block_templates_support();

	$settings['kubioIframePreviewStyles'] = kubio_get_iframe_preview_editor_styles();

	global $post;
	// block_editor_settings_all already ran inside get_block_editor_settings(); a second run appended the duotone
	// styles again ( WP_Duotone::add_editor_settings: svgs + presets twice in the canvas ) and ran every filter twice
	$settings                  = apply_filters( 'kubio/block_editor_settings', $settings, $post );
	$settings['isWooCommerce'] = function_exists( 'WC' );

	$settings['defaultTemplatePartAreas'] = get_allowed_block_template_part_areas();
	$settings['classicThemeTemplates']    = kubio_get_classic_theme_templates();
	$settings['kubioThemeAssetsUrlBase']  = untrailingslashit( apply_filters( 'kubio/importer/kubio-url-placeholder-replacement', '' ) );

	// adding it here since `select('core').getCurrentTheme().theme_uri` returns an empty string.
	$settings['themeUri']                     = get_template_directory_uri();
	$settings['classicHasFrontPageTemplate']  = kubio_third_party_theme_has_front_page_template();
	$settings['classicThemePrimaryTemplates'] = array_keys( kubio_get_classic_theme_primary_templates() );

	$scrollable_image_path = wp_get_theme()->get_file_path( 'resources/images/front-page-preview.jpg' );
	// Handle the Front page suggestion preview image
	if ( file_exists( $scrollable_image_path ) ) {
		$settings['kubioHasFpsScrollPreview'] = true;  // 'resources/images/front-page-preview.jpg';
	} else {
		$settings['kubioHasFpsScrollPreview'] = false; //'screenshot.jpg';
	}

	$settings['supportsLayout'] = isset( $settings['supportsLayout'] ) ? $settings['supportsLayout'] : false;
	$layout                     = array_merge( array( 'contentSize' => '1172px' ), LodashBasic::get( $settings, '__experimentalFeatures.layout', array() ) );

	LodashBasic::set( $settings, '__experimentalFeatures.layout', $layout );
	LodashBasic::set( $settings, '__experimentalFeatures.blocks.core/post-content.layout', $layout );
	return $settings;
}

/**
 * The kubio_snippet_remote_label theme support: add_theme_support( 'kubio_snippet_remote_label' ) for every section, or
 * add_theme_support( 'kubio_snippet_remote_label', array( 'inner-headers', 'kubio-header/headers' ) ) for those
 * categories only; 'navigation' in the list: while the Library picks a navigation ( Cobalt: array( 'navigation' ) ).
 *
 * @return bool|string[] false when the theme doesn't declare it, true for every category, else the categories
 */
function kubio_get_snippet_remote_label_support() {
	$support = get_theme_support( 'kubio_snippet_remote_label' );

	if ( ! $support ) {
		return false;
	}

	// add_theme_support() keeps its extra arguments in an array: array( array( 'inner-headers', ... ) )
	if ( is_array( $support ) && isset( $support[0] ) && is_array( $support[0] ) ) {
		$categories = array_values( array_filter( array_map( 'strval', $support[0] ) ) );

		return $categories ? $categories : false;
	}

	return true;
}

function kubio_block_editor_general_settings( $settings ) {
	$settings['__unstableEnableFullSiteEditingBlocks'] = true;
	$settings['enableFSEBlocks']                       = true;
	$settings['kubioGlobalSettings']                   = (object) Flags::getSettings();

	$settings['kubioLoaded'] = true;

	$settings['kubioThemesBaseURL'] = get_theme_root_uri();

	// the Kubio features a theme turns on ( add_theme_support( 'kubio_<name>' ) ), read in JS by hasKubioThemeSupport()
	$settings['kubioThemeSupports'] = array(
		// the background colors ( Surface, Subtle surface ) in Color scheme and the color pickers; the tokens' CSS
		// ( --kubio-surface, --kubio-surface-subtle ) is printed always
		'surfaceColors'      => current_theme_supports( 'kubio_surface_colors' ),
		// a header's navigation swapped alone ( Swap navigation, its canvas arrows ); else its Swap section replaces the
		// whole header
		'changeNavigation'   => current_theme_supports( 'kubio_change_navigation' ),
		// the Kubio Library's section cards named by their own title ( the remote one ), not "<category> #<n>": true for
		// every section, or a list of section categories ( 'kubio-header/inner-headers', or only 'inner-headers' ) and / or
		// 'navigation' ( the navigation picker; Cobalt: array( 'navigation' ) )
		'snippetRemoteLabel' => kubio_get_snippet_remote_label_support(),
	);
	return $settings;
}

add_filter( 'block_editor_settings_all', 'kubio_block_editor_general_settings', 50 );


function kubio_load_gutenberg_assets() {

	kubio_fix_template_and_parts_default_editor();

	AssetsDependencyInjector::injectKubioScriptDependencies( 'fancybox' );
	AssetsDependencyInjector::injectKubioFrontendStyleDependencies( 'fancybox' );
	AssetsDependencyInjector::injectKubioScriptDependencies( 'jquery-masonry' );

	do_action( 'kubio/editor/load_gutenberg_assets' );
	wp_enqueue_style( 'kubio-pro' );
	wp_enqueue_script( 'kubio-block-patterns' );
	wp_enqueue_script( 'kubio-third-party-blocks' );
	wp_localize_script(
		'kubio-block-patterns',
		'kubioBlockPatterns',
		array(
			'inGutenbergEditor' => ! kubio_is_kubio_editor_page(),
		)
	);
}

function kubio_fix_template_and_parts_default_editor() {

	global $post;

	if ( ! $post ) {
		return;
	}
	if ( ! in_array( $post->post_type, array( 'wp_template', 'wp_template_part' ) ) ) {
		return;
	}
	$preload_paths = array(

		'/wp/v2/themes?context=edit&status=active',

	);

	$preload_data = array_reduce(
		$preload_paths,
		'rest_preload_api_request',
		array()
	);
	$theme_data   = Arr::get( $preload_data, $preload_paths[0] . '.body.0' );
	if ( ! $theme_data ) {
		return;
	}
	//Very dirty method of fixing the bug. But could not find any other method. The normal preload did not seem to fix the issue.
	wp_add_inline_script(
		'wp-core-data',
		sprintf( 'wp.data.select("core").getCurrentTheme = () => { return %s }', wp_json_encode( $theme_data ) ),
		'after'
	);
}

function kubio_get_post_types() {
	$extra_types = get_post_types(
		array(
			'_builtin' => false,
			'public'   => true,
		)
	);

	$types = array();
	global $wp_post_types;

	foreach ( $extra_types as $type ) {
		$types[] = array(
			'entity' => $type,
			'kind'   => 'postType',
			'title'  => $wp_post_types[ $type ]->label,
		);
	}

	return $types;
}

add_action( 'enqueue_block_editor_assets', 'kubio_load_gutenberg_assets' );


function kubio_add_endpoint_details(
	$url,
	$results_per_page = null
) {
	$vars = array( 'context' => 'edit' );

	if ( $results_per_page !== null ) {
		$vars['per_page'] = $results_per_page;
	}

	return $url . '?' . build_query( $vars );
}

/**
 * The block template the front end renders a post or page with: what the editor asks for with a `_wp-find-template`
 * request before it loads the template. Resolved here the same way ( the template loader order for a singular post and
 * Kubio's full width rule for empty pages ), so the template and its parts can be preloaded. Null when the theme has no
 * block templates or none matches.
 *
 * @param WP_Post $post The post or page loaded in the editor.
 * @return WP_Block_Template|null
 */
function kubio_edit_site_resolve_post_template( $post ) {
	// the editor looks the template up on Kubio themes ( no block theme for WordPress, the templates come through Kubio's
	// template loader, lib/full-site-editing/template-loader.php ) and on block themes
	$has_block_templates = kubio_theme_has_kubio_block_support() || wp_is_block_theme();
	if ( ! ( $post instanceof WP_Post ) || ! function_exists( 'resolve_block_template' ) || ! $has_block_templates ) {
		return null;
	}

	$post_id        = (int) $post->ID;
	$is_page        = 'page' === $post->post_type;
	$custom         = get_page_template_slug( $post );
	$static_front   = 'page' === get_option( 'show_on_front' );
	$is_front_page  = $static_front && (int) get_option( 'page_on_front' ) === $post_id;
	$is_posts_page  = $static_front && (int) get_option( 'page_for_posts' ) === $post_id;
	$is_privacy     = (int) get_option( 'wp_page_for_privacy_policy' ) === $post_id;
	$name           = $post->post_name;
	$decoded_name   = $name ? urldecode( $name ) : '';
	$candidates     = array();
	$custom_allowed = $custom && 0 === validate_file( $custom );

	// lib/filters.php: an empty page never saved in Kubio, with no template of its own, opens with the full width template
	// ( is_page() there: not the posts page, the front end treats that one as home )
	if ( $is_page && ! $is_front_page && ! $is_posts_page && kubio_theme_has_kubio_block_support() && ! $custom &&
		! Utils::isTrue( get_post_meta( $post_id, 'saved_in_kubio', true ) ) && '' === trim( $post->post_content ) ) {
		// located directly there, without the hierarchy filter
		$candidates[] = array( 'page', array( 'full-width.php' ), false );
		$candidates[] = array( 'page', array( 'kubio-full-width.php' ), false );
	}

	// wp-includes/template-loader.php order for a singular post
	if ( $is_front_page ) {
		$candidates[] = array( 'frontpage', array( 'front-page.php' ) );
	}
	if ( $is_posts_page ) {
		$candidates[] = array( 'home', array( 'home.php', 'index.php' ) );
	}
	if ( $is_privacy ) {
		$candidates[] = array( 'privacypolicy', array( 'privacy-policy.php' ) );
	}

	$singular = array();
	if ( $custom_allowed ) {
		$singular[] = $custom;
	}
	if ( $is_page ) {
		if ( $decoded_name && $decoded_name !== $name ) {
			$singular[] = "page-{$decoded_name}.php";
		}
		if ( $name ) {
			$singular[] = "page-{$name}.php";
		}
		$singular[]   = "page-{$post_id}.php";
		$singular[]   = 'page.php';
		$candidates[] = array( 'page', $singular );
	} else {
		if ( $decoded_name && $decoded_name !== $name ) {
			$singular[] = "single-{$post->post_type}-{$decoded_name}.php";
		}
		if ( $name ) {
			$singular[] = "single-{$post->post_type}-{$name}.php";
		}
		$singular[]   = "single-{$post->post_type}.php";
		$singular[]   = 'single.php';
		$candidates[] = array( 'single', $singular );
	}
	$candidates[] = array( 'singular', array( 'singular.php' ) );
	$candidates[] = array( 'index', array( 'index.php' ) );

	foreach ( $candidates as $candidate ) {
		$type      = $candidate[0];
		$templates = $candidate[1];
		if ( ! isset( $candidate[2] ) || $candidate[2] ) {
			// the filter get_query_template() applies ( the type without dashes: frontpage_template_hierarchy )
			// phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.DynamicHooknameFound -- core filter, as get_query_template() applies it
			$templates = apply_filters( "{$type}_template_hierarchy", $templates );
		}
		$template = resolve_block_template( $type, $templates, '' );
		if ( $template ) {
			return $template;
		}
	}

	return null;
}

/**
 * The ids of the template parts a template's blocks point to ( Kubio header / footer / sidebar, core template part ).
 *
 * @param string $content The template content.
 * @return string[] Ids like `kubio//header`.
 */
function kubio_edit_site_get_template_part_ids( $content ) {
	$part_blocks = array( 'core/template-part', 'kubio/header', 'kubio/footer', 'kubio/sidebar' );
	$ids         = array();
	$walk        = function ( $blocks ) use ( &$walk, &$ids, $part_blocks ) {
		foreach ( $blocks as $block ) {
			if ( in_array( $block['blockName'], $part_blocks, true ) && ! empty( $block['attrs']['slug'] ) ) {
				$theme = ! empty( $block['attrs']['theme'] ) ? $block['attrs']['theme'] : get_stylesheet();
				$ids[] = $theme . '//' . $block['attrs']['slug'];
			}
			if ( ! empty( $block['innerBlocks'] ) ) {
				$walk( $block['innerBlocks'] );
			}
		}
	};
	$walk( parse_blocks( (string) $content ) );

	return array_values( array_unique( $ids ) );
}

function kubio_edit_site_init( $hook ) {
	if ( ! kubio_is_kubio_editor_page() ) {
		return;
	}
	add_filter( 'use_block_editor_for_post_type', '__return_true' );

	global $current_screen, $post;
	$current_screen->is_block_editor( true );
	$active_theme = wp_get_theme()->get_stylesheet();

	// Inline the Editor Settings
	$settings = kubio_edit_site_get_settings();
	// Preload block editor paths.
	// most of these are copied from edit-forms-blocks.php.

	$preload_paths = array(
		array( '/wp/v2/media', 'OPTIONS' ),
		'/wp/v2/types?context=view',

		'/wp/v2/themes?context=edit&status=active',

		// menu locations and menus
		'/__experimental/menu-locations?context=edit',
		'/wp/v2/menu-locations?context=edit',

		// taxonomies
		'/wp/v2/taxonomies?context=view',

		// global data
		array( '/wp/v2/kubio/global-data/' . kubio_global_data_post_id(), 'OPTIONS' ),

		// general
		array( '/wp/v2/settings', 'OPTIONS' ),
		'/wp/v2/settings',
		kubio_add_endpoint_details( '/wp/v2/kubio/global-data/' . kubio_global_data_post_id() ),

		// the site info core-data asks for: the same fields in the same order as edit-form-blocks.php
		'/?_fields=' . implode(
			',',
			array(
				'description',
				'gmt_offset',
				'home',
				'image_max_bit_depth',
				'image_sizes',
				'image_size_threshold',
				'image_strip_meta',
				'name',
				'site_icon',
				'site_icon_url',
				'site_logo',
				'timezone_string',
				'url',
				'page_for_posts',
				'page_on_front',
				'show_on_front',
			)
		),

	);

	// try to preload current page

	$wp_global_style = 0;
	if ( class_exists( '\WP_Theme_JSON_Resolver' ) && method_exists( WP_Theme_JSON_Resolver::class, 'get_user_global_styles_post_id' ) ) {
		$wp_global_style = WP_Theme_JSON_Resolver::get_user_global_styles_post_id();
	}
	if ( $wp_global_style ) {
		$preload_paths = array_merge(
			$preload_paths,
			array(
				'/wp/v2/global-styles/' . $wp_global_style . '?context=edit',
				array( '/wp/v2/global-styles/' . $wp_global_style, 'OPTIONS' ),
				'/wp/v2/global-styles/themes/' . $active_theme . '?context=view',
			)
		);
	}

	// menus
	$menus = wp_get_nav_menus();
	foreach ( $menus as $menu_term ) {
		$preload_paths[] = "/kubio/v1/menu/{$menu_term->term_id}";
	}

	// prepare editor context
	$editor_context_props = array( 'name' => 'core/edit-site' );

	// a post ID or a template ID ( theme//slug ), null for anything else
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended
	$query_post_id = isset( $_REQUEST['postId'] ) ? kubio_sanitize_editor_post_id( sanitize_text_field( wp_unslash( $_REQUEST['postId'] ) ) ) : null;

	// phpcs:ignore WordPress.Security.NonceVerification.Recommended
	$query_post_type = isset( $_REQUEST['postType'] ) ? sanitize_key( wp_unslash( $_REQUEST['postType'] ) ) : null;
	$page_on_front   = get_option( 'page_on_front', null );
	$post_to_load    = null;

	if ( ! $query_post_id && ! $query_post_type ) {
		if ( $page_on_front ) {
			$post_to_load = get_post( $page_on_front );
			if ( is_wp_error( $post_to_load ) ) {
				$post_to_load = null;
			}
		}
	}

	if ( $query_post_type && $query_post_id ) {
		if ( is_numeric( $query_post_id ) ) {
			$post_to_load = get_post( $query_post_id );
			if ( is_wp_error( $post_to_load ) ) {
				$post_to_load = null;
			}
		} else {
			$post_to_load = kubio_get_block_template( $query_post_id, $query_post_type );

			if ( ! $post_to_load || is_wp_error( $post_to_load ) ) {
				$post_to_load = null;
			}
		}
	}

	if ( $post_to_load ) {
		$post_to_load_type = property_exists( $post_to_load, 'type' ) ? $post_to_load->type : $post_to_load->post_type;
		$post_to_load_id   = property_exists( $post_to_load, 'wp_id' ) ? $post_to_load->wp_id : $post_to_load->ID;

		$editor_context_props['post'] = get_post( $post_to_load_id );
		$rest_path                    = rest_get_route_for_post( $post_to_load_id );
		// $preload_paths[]              = $rest_path;
		$preload_paths[] = add_query_arg( 'context', 'edit', $rest_path );
		$preload_paths[] = sprintf( '/wp/v2/types/%s?context=edit', $post_to_load_type );
	}

	// the template the page renders with and its parts: the editor asks for them one after the other before the canvas
	// shows the page
	$template_to_load = null;
	if ( $post_to_load instanceof WP_Post ) {
		$template_to_load = kubio_edit_site_resolve_post_template( $post_to_load );
		if ( $template_to_load ) {
			$preload_paths[] = kubio_add_endpoint_details( '/wp/v2/templates/' . $template_to_load->id );
		}
	} elseif ( $post_to_load instanceof WP_Block_Template ) {
		// a template or a template part opened on its own: the editor asks for it by id
		$rest_base       = 'wp_template' === $post_to_load->type ? 'templates' : 'template-parts';
		$preload_paths[] = kubio_add_endpoint_details( "/wp/v2/{$rest_base}/{$post_to_load->id}" );
		if ( 'wp_template' === $post_to_load->type ) {
			$template_to_load = $post_to_load;
		}
	}

	if ( $template_to_load ) {
		foreach ( kubio_edit_site_get_template_part_ids( $template_to_load->content ) as $part_id ) {
			$preload_paths[] = kubio_add_endpoint_details( '/wp/v2/template-parts/' . $part_id );
		}
	} else {
		// no block template resolved: the Kubio theme's usual ones
		$preload_paths = array_merge(
			$preload_paths,
			array(
				kubio_add_endpoint_details( "/wp/v2/template-parts/{$active_theme}//footer" ),
				kubio_add_endpoint_details( "/wp/v2/template-parts/{$active_theme}//front-header" ),
				kubio_add_endpoint_details( "/wp/v2/templates/{$active_theme}//front-page" ),
				kubio_add_endpoint_details( "/wp/v2/templates/{$active_theme}//full-width" ),
			)
		);
	}

	$preload_paths_uniq = array();
	foreach ( $preload_paths as $path ) {
		if ( in_array( $path, $preload_paths_uniq, true ) ) {
			continue;
		}
		$preload_paths_uniq[] = $path;
	}
	$preload_paths = $preload_paths_uniq;

	$block_editor_context = new \WP_Block_Editor_Context( $editor_context_props );

	block_editor_rest_api_preload( $preload_paths, $block_editor_context );

	$server_side_settings = get_block_editor_server_block_settings();
	foreach ( array_keys( $server_side_settings ) as $server_side_block_name ) {
		if ( strpos( $server_side_block_name, 'kubio/' ) === 0 ) {
			unset( $server_side_settings[ $server_side_block_name ] );
		}
	}
	wp_add_inline_script(
		'wp-blocks',
		sprintf(
			'wp.blocks.unstable__bootstrapServerSideBlockDefinitions( %s );',
			wp_json_encode( $server_side_settings )
		),
		'after'
	);

	wp_add_inline_script(
		'wp-blocks',
		sprintf(
			'wp.blocks.setCategories( %s );',
			wp_json_encode( get_block_categories( $post ) )
		),
		'after'
	);

	kubio_enqueue_editor_page_assets();
	$settings['postTypes'] = kubio_get_post_types();

	// phpcs:ignore WordPress.Security.NonceVerification.Recommended
	$ai_hash = sanitize_text_field( Flags::get( 'start_with_ai_hash', null ) );

	// phpcs:ignore WordPress.Security.NonceVerification.Recommended
	$ai_hash_param = sanitize_text_field( Arr::get( $_REQUEST, 'ai', null ) );

	$settings['startWithAIFrontPage'] = ( $ai_hash && $ai_hash_param && $ai_hash_param === $ai_hash );

	$black_wizard_onboarding_hash = Flags::get( 'black_wizard_onboarding_hash', null );

	// phpcs:ignore WordPress.Security.NonceVerification.Recommended
	$black_wizard_onboarding_param              = sanitize_text_field( Arr::get( $_REQUEST, 'black-wizard-onboarding', null ) );
	$settings['startWithBlackWizardOnboarding'] = ( kubio_is_black_wizard_onboarding_enabled() &&
		$black_wizard_onboarding_hash &&
		$black_wizard_onboarding_param &&
		$black_wizard_onboarding_hash === $black_wizard_onboarding_param );

	if ( $settings['startWithBlackWizardOnboarding'] ) {
		add_filter(
			'admin_body_class',
			function ( $classes ) {
				$classes .= ' kubio-will-have-black-wizard-onboarding';
				return $classes;
			}
		);
	}

	// the starter wizard's link ( kubioEditorGenerateAIURL ): the editor starts the AI generation on load
	if ( isset( $_GET['generate-ai-frontpage'], $_GET['_wpnonce'] ) &&
		wp_verify_nonce( sanitize_key( wp_unslash( $_GET['_wpnonce'] ) ), 'kubio-generate-ai-frontpage' ) &&
		! Flags::get( 'generated_from_getting_started', false ) ) {
		$settings['startGeneratingAIFrontPage'] = true;
		Flags::set( 'generated_from_getting_started', true );
	}

	wp_add_inline_script(
		'kubio-editor',
		sprintf(
			"window.kubioEditSiteSettings = %s;\n" .
			'wp.domReady( function() { kubio.editor.initialize( "kubio-editor", window.kubioEditSiteSettings );	} );',
			wp_json_encode( $settings )
		),
		'after'
	);

	wp_add_inline_style( 'kubio-editor', kubio_render_global_colors() );

	// No block directory ( "Available to install" plugin suggestions ) in the Kubio editor's inserter.
	remove_action( 'enqueue_block_editor_assets', 'wp_enqueue_editor_block_directory_assets' );

	// phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- core action: other plugins load their editor assets
	do_action( 'enqueue_block_editor_assets' );
	do_action( 'kubio/editor/enqueue_assets' );

	$editor_styles = function_exists( 'get_editor_stylesheets' ) ? get_editor_stylesheets() : null;
	if (
		current_theme_supports( 'wp-block-styles' ) ||
		( ! is_array( $editor_styles ) || count( $editor_styles ) === 0 )
	) {
		wp_enqueue_style( 'wp-block-library-theme' );
	}
}

add_action( 'admin_enqueue_scripts', 'kubio_edit_site_init' );

// The code editor ( CodeMirror ) for the CSS fields ( Additional CSS ), in both editors: `enqueue_block_editor_assets`
// runs in both. TinyMCE is not loaded anymore: the text fields with tags ( copyright, posts not found ) use the inline
// rich text.
add_action(
	'enqueue_block_editor_assets',
	function () {
		wp_enqueue_code_editor( array() );
	}
);

/**
 * Renders the Menu Page
 *
 * @return void
 */
function kubio_edit_site_render_block_editor() {
	?>
	<div id="kubio-editor" class="kubio"></div>
	<?php
}

/**
 * The editor loader: one full screen loader, over the whole page until the canvas is ready ( removed by the editor,
 * iframe-wrapper.js ). An iframe, its animation keeps going while the editor scripts run. Printed at the start of the
 * admin content ( not in #wpbody-content, its other children are hidden ), before the admin menu and the editor.
 *
 * @return void
 */
function kubio_edit_site_print_editor_loader() {
	if ( ! kubio_is_kubio_editor_page() ) {
		return;
	}
	?>
	<div id="kubio-editor-loader" class="kubio-loading-editor">
		<?php
		echo wp_kses(
			kubio_get_iframe_loader(
				array(
					'size'       => '96px',
					'frame_size' => '100%',
					'bg-color'   => '#f5f5f8',
					'fullscreen' => '1',
					'message'    => __( 'Loading the editor', 'kubio' ),
				)
			),
			kubio_iframe_loader_allowed_html()
		);
		?>
	</div>
	<?php
}

add_action( 'in_admin_header', 'kubio_edit_site_print_editor_loader' );

/**
 * The Kubio editor page's own style: the editor over the whole admin page and the loader.
 */
function kubio_edit_site_enqueue_page_style() {
	if ( ! kubio_is_kubio_editor_page() ) {
		return;
	}

	// no file: a handle only to carry the inline style
	wp_register_style( 'kubio-editor-page', false, array(), KUBIO_VERSION );
	wp_enqueue_style( 'kubio-editor-page' );
	wp_add_inline_style(
		'kubio-editor-page',
		'
div#wpcontent,
#wpbody-content {
	position: fixed;
	z-index: 1000000;
	width: 100vw;
	height: 100vh;
	background: #fff;
	top: 0%;
	left: 0%;
	right: 0;
	border: 0;
	display: block;
	box-sizing: border-box;
}

#wp-link-backdrop {
	z-index: 1000050;
}

#wp-link-wrap {
	z-index: 1000100;
}

#kubio-editor {
	position: absolute;
	top: 0;
	bottom: 0;
	left: 0;
	right: 0;
	z-index: 1000;
	width: 100%;
	height: 100%;
	display: block !important;
}


.kubio-loading-editor {
	position: fixed;
	inset: 0;
	z-index: 1000040;
	background: #f5f5f8;
	transition: opacity 0.3s ease;
}

.kubio-loading-editor.is-hidden {
	opacity: 0;
	pointer-events: none;
}

'
	);
}

add_action( 'admin_enqueue_scripts', 'kubio_edit_site_enqueue_page_style' );

/**
 * Registers the new WP Admin Menu
 *
 * @return void
 */
function kubio_edit_site_add_menu_page() {

	if ( ! current_user_can( 'edit_theme_options' ) ) {
		return;
	}

	add_menu_page(
		__( 'Kubio', 'kubio' ),
		sprintf(
			'<span class="kubio-menu-item"><span class="kubio-menu-item--icon">%s</span><span>%s</span></span>',
			kubio_get_logo_svg(),
			__( 'Kubio', 'kubio' )
		),
		'edit_posts',
		'kubio',
		'kubio_edit_site_render_block_editor',
		'data:image/svg+xml;base64,' . base64_encode( str_replace( '<svg', '<svg fill="#5246F1" ', KUBIO_LOGO_SVG ) ),
		20
	);

	add_submenu_page(
		'themes.php',
		__( 'Kubio', 'kubio' ),
		__( 'Edit with Kubio', 'kubio' ),
		'edit_posts',
		'kubio_appearance_edit',
		'kubio_edit_site_render_block_editor',
		1
	);

	global $submenu;

	if ( isset( $submenu['themes.php'] ) ) {
		foreach ( $submenu['themes.php'] as $index => $submenu_item ) {
			if ( $submenu_item[2] === 'kubio_appearance_edit' ) {
				$submenu['themes.php'][ $index ][2] = Utils::kubioGetEditorURL();
			}
		}
	}
}

function kubio_admin_page_submenu_hook() {
	global $submenu;

	$kubio_submenu = Arr::get( $submenu, 'kubio', null );

	if ( is_array( $kubio_submenu ) ) {
		foreach ( $kubio_submenu as $index => $submenu_data ) {
			$menu_slug = Arr::get( $submenu_data, '2', null );
			if ( $menu_slug === 'kubio' ) {
				$submenu['kubio'][ $index ][0] = __( 'Open Kubio Editor', 'kubio' );
			}
		}
	}
}

add_action( 'admin_menu', 'kubio_admin_page_submenu_hook', 200 );

add_action( 'admin_menu', 'kubio_edit_site_add_menu_page' );

/**
 * The Kubio item of the admin menu ( on every admin screen, like the menu ): an inline style on WordPress' admin-menu
 * style.
 */
function kubio_admin_menu_style() {
	wp_add_inline_style(
		'admin-menu',
		'
#adminmenu .toplevel_page_kubio .wp-menu-image {
	display: none;
}

.wp-admin.folded #adminmenu .toplevel_page_kubio .wp-menu-image {
	display: block;
	background-size: 16px auto;
}

#adminmenu .kubio-menu-item {
	display: flex;
	align-items: center;
}

#adminmenu .kubio-menu-item>span {
	display: block;
	line-height: 1;
}

#adminmenu .kubio-menu-item--icon {
	color: rgba(240, 246, 252, .6);
}
body:not(.admin-color-fresh)  #adminmenu .kubio-menu-item--icon {
	color: hsl(0, 7%, 95%);
}

#adminmenu .wp-menu-name:hover .kubio-menu-item--icon {
	color: inherit;
}

#adminmenu .kubio-menu-item--icon svg {
	fill: currentColor;
	height: 15px;
	margin-right: 11px;
}

#adminmenu .wp-menu-open .kubio-menu-item--icon svg {
	fill: #fff;
}

#adminmenu .toplevel_page_kubio div.wp-menu-name {
	padding: 8px 8px 8px 10px;
}

#adminmenu .wp-submenu .kubio-menu-item--icon {
	display: none;
}

'
	);
}

add_action( 'admin_enqueue_scripts', 'kubio_admin_menu_style' );

/**
 * Removes Jetpack Notifications' styles and scripts.
 *
 * This used to register show_on_front, page_on_front, page_for_posts and site_icon for the REST settings. WordPress 7.0+
 * registers them itself ( register_initial_settings and the Site Logo block ), with its own sanitizing.
 */
function kubio_register_site_editor_homepage_settings() {
	if ( class_exists( 'Jetpack_Notifications' ) ) {
		remove_action( 'wp_head', array( Jetpack_Notifications::init(), 'styles_and_scripts' ), 120 );
		remove_action( 'admin_head', array( Jetpack_Notifications::init(), 'styles_and_scripts' ) );
	}
}

add_action( 'init', 'kubio_register_site_editor_homepage_settings', 100 );

function kubio_editor_add_default_template_types( $template_types ) {
	if ( kubio_is_kubio_editor_page() && is_user_logged_in() ) {
		$kubio_templates = array(
			'full-width'       => array(
				'title'       => _x( 'Full Width', 'Template name', 'kubio' ),
				'description' => __(
					'Recommended Kubio template to display individual pages. This template works best with the Kubio provided blocks and predesigned sections.',
					'kubio'
				),
			),
			'kubio-full-width' => array(
				'title'       => _x( 'Kubio Full Width', 'Template name', 'kubio' ),
				'description' => __(
					'Recommended Kubio template to display individual pages. This template works best with the Kubio provided blocks and predesigned sections.',
					'kubio'
				),
			),
		);

		foreach ( $kubio_templates as $slug => $settings ) {
			$template_types[ $slug ] = $settings;
		}
	}

	return $template_types;
}

add_filter( 'default_template_types', 'kubio_editor_add_default_template_types' );

add_action(
	'init',
	function () {
		if ( kubio_is_kubio_editor_page() && is_user_logged_in() ) {
			$has_valid_req = Utils::validateRequirements();

			if ( is_wp_error( $has_valid_req ) ) {
				// the requirements page goes through wp_die(), which prints its own page without the enqueue queue: its
				// style ( and the notice's, kubio_requirements_notice_css ) is printed with the content on purpose
				ob_start();
				?>
			<style>
				body#error-page {
					margin: 0;
					position: absolute;
					top: 50%;
					left: 50%;
					transform: translate(-50%, -50%);
					border-left: 4px solid #fb3e41;
					padding-top: 0;
					padding-bottom: 0;
				}

				body#error-page .kubio-mrn {
					flex-direction: column;
					align-items: flex-start;
				}

				body#error-page .kubio-mrn-icon-holder {
					padding-bottom: 12px;
				}

				body#error-page br {
					display: none;
				}

				p {
					margin: 12px 0 0 0;
				}

				body#error-page a {
					margin-top: 16px;
					display: block;
				}

				#error-page p.kubio-mrn-rollback-message>a {
					display: inline;
				}

				<?php echo wp_strip_all_tags( kubio_requirements_notice_css() ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- the plugin's own static CSS, no tags ?>
			</style>
				<?php
				_kubio_requirements_not_met_notice();
				$content = ob_get_clean();
				// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- the requirements notice, escaped where it is built ( _kubio_requirements_not_met_notice ) and its static style
				wp_die( $content );
			}

			if ( ! current_user_can( 'edit_theme_options' ) ) {
				wp_die(
					'<h1>' . esc_html__( 'You need a higher level of permission.', 'kubio' ) . '</h1>' .
						'<p>' . esc_html__( 'Sorry, you are not allowed to customize this site.', 'kubio' ) . '</p>',
					403
				);
			}
		}
	},
	5
);

/**
 * Registers block editor 'kubio_section' post type.
 */
function kubio_register_kubio_section_post_type() {
	if ( post_type_exists( 'kubio_section' ) ) {
		return;
	}

	$args = array(
		'label'               => __( 'Kubio Section', 'kubio' ),
		'public'              => false,
		'show_ui'             => false,
		'show_in_rest'        => true,
		'show_in_menu'        => false,
		'show_in_nav_menus'   => false,
		'rewrite'             => false,
		'exclude_from_search' => true,
		'publicly_queryable'  => false,
		'rest_base'           => 'kubio_section',
		'capabilities'        => array(
			'read'                   => 'edit_theme_options',
			'create_posts'           => 'edit_theme_options',
			'edit_posts'             => 'edit_theme_options',
			'edit_published_posts'   => 'edit_theme_options',
			'delete_published_posts' => 'edit_theme_options',
			'edit_others_posts'      => 'edit_theme_options',
			'delete_others_posts'    => 'edit_theme_options',
		),
		'map_meta_cap'        => true,
		'supports'            => array(
			'title',
			'editor',
			'revisions',
		),
	);

	register_post_type( 'kubio_section', $args );
}

add_action( 'init', 'kubio_register_kubio_section_post_type', 9 );


/**
 * Registers block editor 'kubio_section' post type.
 */
function kubio_register_kubio_favorites_post_type() {
	if ( post_type_exists( 'kubio_favorites' ) ) {
		return;
	}

	$args = array(
		'label'               => __( 'Kubio Favorites', 'kubio' ),
		'public'              => false,
		'show_ui'             => false,
		'show_in_rest'        => true,
		'show_in_menu'        => false,
		'show_in_nav_menus'   => false,
		'rewrite'             => false,
		'exclude_from_search' => true,
		'publicly_queryable'  => false,
		'rest_base'           => 'kubio_favorites',
		'capabilities'        => array(
			'read'                   => 'edit_theme_options',
			'create_posts'           => 'edit_theme_options',
			'edit_posts'             => 'edit_theme_options',
			'edit_published_posts'   => 'edit_theme_options',
			'delete_published_posts' => 'edit_theme_options',
			'edit_others_posts'      => 'edit_theme_options',
			'delete_others_posts'    => 'edit_theme_options',
		),
		'map_meta_cap'        => true,
		'supports'            => array(
			'title',
			'editor',
			'revisions',
		),
		'can_export'          => false,
	);

	register_post_type( 'kubio_favorites', $args );
}

add_action( 'init', 'kubio_register_kubio_favorites_post_type', 9 );

//From gutenberg_bootstrap_server_block_bindings_sources
function kubio_load_block_bindings_sources() {
	if ( ! kubio_is_kubio_editor_page() ) {
		return;
	}
	$registered_sources = get_all_registered_block_bindings_sources();
	if ( ! empty( $registered_sources ) ) {
		$filtered_sources = array();
		foreach ( $registered_sources as $source ) {
			$filtered_sources[] = array(
				'name'        => $source->name,
				'label'       => $source->label,
				'usesContext' => $source->uses_context,
			);
		}
		ob_start();
		?>
		<script>
			(function() {
				var kubioBindingSources = <?php echo wp_json_encode( $filtered_sources, JSON_HEX_TAG | JSON_HEX_AMP ); ?>;

				let bindingSourcesAreSupported = wp.blocks && wp.blocks.getBlockBindingsSource && wp.blocks.registerBlockBindingsSource;
				if (!bindingSourcesAreSupported) {
					return
				}
				for (const source of kubioBindingSources) {
					!wp.blocks.getBlockBindingsSource(source.name) && wp.blocks.registerBlockBindingsSource(source);
				}
			})()
		</script>
		<?php

		$script = kubio_script_from_buffer( ob_get_clean() );
		wp_add_inline_script(
			'wp-blocks',
			$script
		);
	}
}

add_action( 'enqueue_block_editor_assets', 'kubio_load_block_bindings_sources', 5 );

add_filter(
	'doing_it_wrong_trigger_error',
	static function ( $trigger, $function_name, $message ) {
		if (
			'WP_Styles::add' === $function_name
			&& str_contains( $message, 'block-style-variation-styles' )
			&& str_contains( $message, 'global-styles' )
		) {
			return false;
		}

		return $trigger;
	},
	10,
	3
);


/**
 * Style handles enqueued on `enqueue_block_assets` for the editors ( and the kubio editor iframe preview ).
 *
 * @param bool $with_kubio_editor Include the kubio editor style ( only loaded on the kubio editor page ).
 * @return string[]
 */
function kubio_get_editor_block_assets_style_handles( $with_kubio_editor = false ) {
	$style_handles = array();

	if ( $with_kubio_editor ) {
		$style_handles = array( 'kubio-editor', 'kubio-editor-style' );
	}

	$style_handles = array_merge(
		$style_handles,
		array(
			'kubio-controls',
			'kubio-utils',
			'kubio-format-library',
			'kubio-pro',
			'kubio-block-library-editor',
			'kubio-third-party-blocks',
			'kubio-icons',
		)
	);

	if ( kubio_wpml_is_active() ) {
		$styles_to_copy = array(
			'legacy-dropdown',
			'legacy-dropdown-click',
			'legacy-list-horizontal',
			'legacy-list-vertical',
			'legacy-post-translations',
			'menu-item',
		);

		foreach ( $styles_to_copy as $style ) {
			$style_handles[] = "kubio-copy-of-wpml-{$style}";
		}
	}

	$style_handles = apply_filters( 'kubio/kubio_get_editor_style/style_handles', $style_handles );

	$wp_styles = wp_styles();
	foreach ( array_keys( $wp_styles->registered ) as $handle ) {
		if ( strpos( $handle, AssetsDependencyInjector::KUBIO_DEPENENCY_PREFIX ) === 0 ) {
			array_unshift( $style_handles, $handle );
		}
	}

	return $style_handles;
}

function kubio_editor_include_block_assets() {

	// enqueue_block_assets also runs on the public frontend. These are editor assets, so load them only
	// in the admin editors ( and their iframed assets ) and in the kubio editor iframe preview
	if ( ! is_admin() && ! kubio_is_hybdrid_theme_iframe_preview() ) {
		return;
	}

	$style_handles = kubio_get_editor_block_assets_style_handles( kubio_is_kubio_editor_page() );

	foreach ( $style_handles as $handle ) {
		if ( wp_style_is( $handle, 'registered' ) ) {
			wp_enqueue_style( $handle );
		}
	}

	$script_handles = kubio_get_frontend_scripts();

	$wp_scripts = wp_scripts();
	foreach ( array_keys( $wp_scripts->registered ) as $handle ) {
		if ( strpos( $handle, AssetsDependencyInjector::KUBIO_DEPENENCY_PREFIX ) === 0 ) {
			array_unshift( $script_handles, $handle );
		}
	}

	foreach ( $script_handles as $handle ) {
		if ( wp_script_is( $handle, 'registered' ) ) {
			wp_enqueue_script( $handle );
		}
	}
}

add_action( 'enqueue_block_assets', 'kubio_editor_include_block_assets' );

/**
 * Styles for the kubio editor iframe that loads the real page ( `__kubio-site-edit-iframe-preview` ).
 *
 * `__unstableResolvedAssets` contains everything the block editor content needs ( the `enqueue_block_assets`
 * styles and scripts, `wp-edit-blocks` and the blocks editor styles ). The page loaded in the iframe already
 * prints the `enqueue_block_assets` part and its own scripts, so adding the resolved assets on top of it loads
 * them twice. This returns only the editor styles the page does not print ( like _wp_get_iframed_editor_assets,
 * without `enqueue_block_assets`, scripts and font faces ).
 *
 * @return string
 */
function kubio_get_iframe_preview_editor_styles() {
	global $wp_styles;

	$current_wp_styles = $wp_styles;

	// phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
	$wp_styles             = new WP_Styles();
	$wp_styles->registered = $current_wp_styles->registered;

	$wp_styles->done = array_merge(
		// printed by the page itself
		kubio_get_editor_block_assets_style_handles(),
		array(
			'classic-theme-styles',
			// admin and classic editor styles, they would style the page
			'common',
			'forms',
			'wp-reset-editor-styles',
			'wp-editor-classic-layout-styles',
		)
	);

	wp_enqueue_style( 'wp-edit-blocks' );
	wp_enqueue_style( 'kubio-editor' );
	wp_enqueue_style( 'kubio-editor-style' );

	foreach ( WP_Block_Type_Registry::get_instance()->get_all_registered() as $block_type ) {
		if ( isset( $block_type->editor_style_handles ) && is_array( $block_type->editor_style_handles ) ) {
			foreach ( $block_type->editor_style_handles as $style_handle ) {
				wp_enqueue_style( $style_handle );
			}
		}
	}

	$has_emoji_styles = has_action( 'wp_print_styles', 'print_emoji_styles' );
	if ( $has_emoji_styles ) {
		remove_action( 'wp_print_styles', 'print_emoji_styles' );
	}

	ob_start();
	wp_print_styles();
	$styles = ob_get_clean();

	if ( $has_emoji_styles ) {
		add_action( 'wp_print_styles', 'print_emoji_styles' );
	}

	// phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
	$wp_styles = $current_wp_styles;

	return $styles;
}
