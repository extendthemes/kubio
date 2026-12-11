<?php


use Kubio\Core\Arr;


if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Retrieve the changeset post function
 *
 * @param  string $uuid
 * @return WP_Post|null
 */
function kubio_get_changeset_post_by_uuid( $uuid ) {
	if ( empty( $uuid ) ) {
		return null;
	}

	$args = array(
		'name'        => $uuid,
		'post_type'   => 'kubio_changeset',
		'post_status' => array( 'publish', 'draft' ),
	);

	$posts = get_posts( $args );

	if ( empty( $posts ) ) {
		return null;
	}

	return $posts[0];
}

/**
 * @param $uuid
 *
 * @return array|null
 */
function kubio_get_changeset_by_uuid( $uuid ) {

	if ( empty( $uuid ) ) {
		return null;
	}

	// phpcs:ignore Squiz.PHP.DisallowMultipleAssignments.FoundInControlStructure
	if ( $cached = wp_cache_get( "{$uuid}-data", 'kubio/preview' ) ) {
		return $cached;
	}

	$changeset = kubio_get_changeset_post_by_uuid( $uuid );

	if ( $changeset ) {
		$content = json_decode( $changeset->post_content, true );
		wp_cache_set( "{$uuid}-data", $content, 'kubio/preview' );

		return $content;
	}

	return null;
}


function kubio_get_current_changeset_data( $path = '', $fallback = null ) {
	static $changeset_data;

	if ( ! $changeset_data ) {
		$uuid           = kubio_get_preview_uuid();
		$changeset_data = kubio_get_changeset_by_uuid( $uuid );
	}

	if ( empty( $path ) ) {
		return $changeset_data;
	}

	return Arr::get( $changeset_data, $path, $fallback );
}

function kubio_prepare_changest_post() {

	// phpcs:ignore Squiz.PHP.DisallowMultipleAssignments.FoundInControlStructure
	if ( $cached = wp_cache_get( 'uuid', 'kubio/preview' ) ) {
		return $cached;
	}

	$post_type = 'kubio_changeset';
	$uuid      = wp_generate_uuid4();

	// make a bit of a cleanup first
	$all_posts = get_posts(
		array(
			'post_type'   => $post_type,
			'numberposts' => - 1,
			'date_query'  => array(
				'column' => 'post_date',
				'before' => '- 1 day',
			),
		)
	);

	foreach ( $all_posts as $post ) {
		wp_delete_post( $post->ID, true );
	}

	wp_insert_post(
		array(
			'post_content' => '',
			'post_status'  => 'publish',
			'post_type'    => $post_type,
			'post_name'    => $uuid,
			'post_title'   => $uuid,
			'guid'         => uniqid( "$post_type-" . time() . '-' ),
		),
		false
	);

	wp_cache_set( 'uuid', $uuid, 'kubio/preview' );
	wp_cache_set( "{$uuid}-data", array(), 'kubio/preview' );

	return $uuid;
}

function kubio_register_preview_data_post() {

	$args = array(
		'label'            => __( 'Kubio Preview', 'kubio' ),
		'public'           => false,
		'show_ui'          => false,
		'show_in_rest'     => true,
		'rest_base'        => 'kubio/preview-changeset',
		'hierarchical'     => false,
		'rewrite'          => false,
		'query_var'        => false,
		'can_export'       => false,
		'delete_with_user' => false,
		'capabilities'     => array(
			'read'                   => 'edit_theme_options',
			'create_posts'           => 'edit_theme_options',
			'edit_posts'             => 'edit_theme_options',
			'edit_published_posts'   => 'edit_theme_options',
			'delete_published_posts' => 'edit_theme_options',
			'edit_others_posts'      => 'edit_theme_options',
			'delete_others_posts'    => 'edit_theme_options',
		),
		'map_meta_cap'     => true,
		'supports'         => array(
			'title',
			'author',
			'editor',
		),
	);
	register_post_type( 'kubio_changeset', $args );
}


add_action( 'init', 'kubio_register_preview_data_post' );

add_filter(
	'kubio/block_editor_settings',
	function ( $settings ) {
		$settings['changeset_uuid'] = kubio_prepare_changest_post();
		return $settings;
	}
);


// delete changeset when browser refreshes
add_action(
	'wp_ajax_kubio-delete-changeset',
	function () {
		check_ajax_referer( 'kubio_ajax_nonce' );
		$uuid = sanitize_text_field( Arr::get( $_REQUEST, 'uuid', false ) );

		$changeset = kubio_get_changeset_post_by_uuid( $uuid );

		if ( $changeset && intval( $changeset->post_author ) === get_current_user_id() ) {
			wp_delete_post( $changeset->ID, true );
		}
	}
);

function kubio_get_template_part_id_by_slug( $slug ) {
	$stylesheet          = get_stylesheet();
	$template_part_query = new WP_Query(
		array(
			'post_type'      => 'wp_template_part',
			'post_status'    => array( 'publish' ),
			'post_name__in'  => array( $slug ),
			'posts_per_page' => 1,
			'no_found_rows'  => true,
			// phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query
			'tax_query'      => array(
				array(
					'taxonomy' => 'wp_theme',
					'field'    => 'name',
					'terms'    => array( $stylesheet ),
				),
			),
		)
	);

	return $template_part_query->have_posts() ? $template_part_query->next_post()->ID : null;
}

function kubio_get_template_part_block_id( $block ) {
	$id    = Arr::get( $block, 'attrs.postId', 0 );
	$slug  = Arr::get( $block, 'attrs.slug', '' );
	$theme = Arr::get( $block, 'attrs.theme', '' );

	if ( $id ) {
		return $id;
	}

	return kubio_get_template_part_id_by_slug( $slug, $theme );
}


require_once __DIR__ . '/autosaves-preview.php';
require_once __DIR__ . '/menu-preview.php';
require_once __DIR__ . '/site-data-preview.php';


function kubio_get_preview_uuid() {
	if ( ! kubio_is_page_preview() ) {
		return false;
	}

	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- only shows the page, to a user who can use the Kubio editor
	$uuid = isset( $_REQUEST['kubio-preview'] ) ? sanitize_text_field( wp_unslash( $_REQUEST['kubio-preview'] ) ) : false;
	$uuid = $uuid === 'saved' ? false : $uuid;

	return $uuid;
}

/**
 * A preview from the Kubio editor: shows the unsaved changes, so only to users who can use the editor.
 */
function kubio_is_page_preview() {
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- only shows the page, to a user who can use the Kubio editor
	return isset( $_REQUEST['kubio-preview'] ) && current_user_can( 'edit_theme_options' );
}

add_action(
	'init',
	function () {
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- only shows the page, to a user who can use the Kubio editor
		$requested = isset( $_REQUEST['kubio-preview'] ) ? sanitize_text_field( wp_unslash( $_REQUEST['kubio-preview'] ) ) : '';

		// unsaved changes ( a changeset UUID ) are for the users who can use the Kubio editor; the saved page is public anyway
		if ( '' !== $requested && 'saved' !== $requested && ! current_user_can( 'edit_theme_options' ) ) {
			wp_die( esc_html__( 'You are not allowed to see this preview.', 'kubio' ), '', array( 'response' => 403 ) );
		}

		$uuid = kubio_get_preview_uuid();

		if ( kubio_is_page_preview() ) {
			show_admin_bar( false );
			add_action( 'wp_enqueue_scripts', 'kubio_enqueue_preview_url_maintainer' );
		}

		if ( ! empty( $uuid ) ) {

			$changeset_data = kubio_get_current_changeset_data();

			if ( empty( $changeset_data ) ) {
				wp_die( esc_html__( 'Current preview state is unavailable', 'kubio' ) );
			}

			kubio_handle_autosaved_posts_and_templates();

			$custom_entities = kubio_get_current_changeset_data( 'customEntities', array() );
			$custom_data     = (array) kubio_get_current_changeset_data( 'customData', array() );

			foreach ( $custom_entities as $item ) {
				do_action( 'kubio/preview/handle_custom_entities', $item );
			}

			do_action( 'kubio/preview/handle_custom_data', $custom_data );

		}
	}
);


function kubio_enqueue_preview_url_maintainer() {
	if ( is_user_logged_in() ) {
		wp_enqueue_script( 'kubio-maintain-preview-url', kubio_url( '/static/maintain-preview-url.js' ), array( 'wp-url' ), KUBIO_VERSION, true );
		wp_add_inline_script( 'kubio-maintain-preview-url', 'kubioMaintainPreviewURLBase = ' . wp_json_encode( site_url() ) . ';', 'before' );
	}
}


add_action(
	'wp_ajax_kubio_url_previewer',
	function () {

		// check for the kubio editor nonce
		check_ajax_referer( 'kubio_ajax_nonce' );

		$url     = sanitize_text_field( Arr::get( $_REQUEST, 'url', '' ) );
		$message = sanitize_text_field( Arr::get( $_REQUEST, 'empty_message', __( 'No URL provided', 'kubio' ) ) );
		$content = '';

		if ( empty( $url ) ) {
			$content = kubio_get_iframe_loader(
				array(
					'message'  => esc_html( $message ),
					'bg-color' => '#333333',
					'color'    => '#ffffff',
					'size'     => '60px',
				)
			);
		} else {
			$content = sprintf( '<iframe allowfullscreen allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" src="%s"></iframe>', esc_url( $url ) );
		}

		$allowed_html = array_merge(
			kubio_iframe_loader_allowed_html(),
			array(
				'iframe' => array(
					'style'             => true,
					'allowtransparency' => true,
					'width'             => true,
					'height'            => true,
					'src'               => true,
					'allowfullscreen'   => true,
					'allow'             => true,
					'referrerpolicy'    => true,
				),
			)
		);

		// a fullscreen iframe with the url. Its own minimal HTML page ( no wp_head / wp_footer, it ends with exit ), so the
		// style is printed in its <head>: there is no enqueue queue that would print it
		?>
		<!DOCTYPE html>
			<html lang="en">
			<head>
				<meta charset="UTF-8">
				<meta name="viewport" content="width=device-width, initial-scale=1.0">
				<title>Kubio URL Previewer</title>
				<style>
					iframe {
						border: none !important;
						display: block!important;
						position: absolute!important;
						top: 0!important;
						left: 0!important;
						width: 100%!important;
						height: 100%!important;
					}
				</style>
			</head>
			<body style="margin:0; padding:0; overflow:hidden;">
				<?php echo wp_kses( $content, $allowed_html ); ?>
			</body>
		</html>
		<?php
		exit;
	}
);
