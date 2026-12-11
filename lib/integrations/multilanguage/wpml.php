<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function kubio_wpml_is_active() {
	static $is_active = null;
	if ( $is_active === null ) {
		$is_active = defined( 'ICL_SITEPRESS_VERSION' );
	}

	return $is_active && ! kubio_polylang_is_active();
}


function kubio_wpml_get_translated_string( $string ) {
	if ( ! kubio_wpml_is_active() || ! is_string( $string ) ) {
		return $string;
	}
	// phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WPML filter
	return apply_filters( 'wpml_translate_single_string', $string, KUBIO_WPML_BLOCK_DEFAULTS_ID, $string );
}

function kubio_wpml_get_translated_media_id( $id ) {
	if ( ! kubio_wpml_is_active() ) {
		return $id;

	}
	// phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WPML filter
	$current_language = apply_filters( 'wpml_current_language', null );

	// phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WPML filter
	$translated_attachment_id = apply_filters( 'wpml_object_id', $id, 'attachment', true, $current_language );

	return $translated_attachment_id;
}

function kubio_wpml_get_translated_media_url( $url ) {
	if ( ! kubio_wpml_is_active() || empty( $url ) ) {
		return $url;
	}
	$image_id = attachment_url_to_postid( $url );
	if ( ! $image_id ) {
		return $url;
	}

	$translated_image_id = \kubio_wpml_get_translated_media_id( $image_id );
	if ( ! $translated_image_id ) {
		return $url;
	}
	$new_url = wp_get_attachment_url( $translated_image_id );
	if ( $new_url ) {
		return $new_url;
	}
	return $url;
}

function kubio_wpml_get_original_language_post_id( $post_id, $post_type ) {
	if ( ! kubio_wpml_is_active() ) {
		return $post_id;
	}

	// phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WPML filter
	$translated_id = apply_filters( 'wpml_object_id', $post_id, $post_type, true, wpml_get_default_language() );
	if ( ! empty( $translated_id ) && $translated_id !== 0 && $translated_id !== $post_id ) {
		$post_id = $translated_id;
	}

	return $post_id;
}

/**
 * Hides WPML's translation links and flags in the template and template part lists: Kubio translates templates in
 * its own editor. Enqueued only on those two screens, so it cannot reach any other WordPress screen.
 */
function kubio_wpml_hide_template_translation_column() {
	if ( ! kubio_wpml_is_active() ) {
		return;
	}

	$screen = get_current_screen();
	if ( ! $screen || 'edit' !== $screen->base || ! in_array( $screen->post_type, array( 'wp_template', 'wp_template_part' ), true ) ) {
		return;
	}

	// no file: a handle only to carry the inline style
	wp_register_style( 'kubio-wpml-template-lists', false, array(), KUBIO_VERSION );
	wp_enqueue_style( 'kubio-wpml-template-lists' );
	wp_add_inline_style(
		'kubio-wpml-template-lists',
		'.edit-php :is(th#icl_translations, th.column-icl_translations, td.icl_translations) :is(a, img) { visibility: hidden; }'
	);
}

add_action( 'admin_enqueue_scripts', 'kubio_wpml_hide_template_translation_column' );
