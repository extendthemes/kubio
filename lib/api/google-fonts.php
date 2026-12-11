<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * The Google Fonts list of the font pickers: the WordPress Google Fonts collection ( WP 6.5+, ~3 MB: every family with
 * the file and the preview of each font face ) reduced to what the pickers use, the family, the category and the
 * variants ( ~180 KB ). Cached for a week, per WordPress version ( the collection file changes with it ).
 */

add_action(
	'rest_api_init',
	function () {
		register_rest_route(
			'kubio/v1',
			'/google-fonts',
			array(
				'methods'             => 'GET',
				'callback'            => 'kubio_api_get_google_fonts',
				'permission_callback' => function () {
					return current_user_can( 'edit_posts' );
				},
			)
		);
	}
);

/**
 * A font face as a Google Fonts variant: `regular`, `italic`, `700`, `700italic`.
 *
 * @param array $font_face A font face of the collection.
 * @return string
 */
function kubio_google_fonts_face_to_variant( $font_face ) {
	$weight = (string) ( isset( $font_face['fontWeight'] ) ? $font_face['fontWeight'] : '400' );
	$italic = isset( $font_face['fontStyle'] ) && 'italic' === $font_face['fontStyle'];

	if ( '400' === $weight ) {
		return $italic ? 'italic' : 'regular';
	}

	return $weight . ( $italic ? 'italic' : '' );
}

function kubio_api_get_google_fonts() {
	$cache_key = 'kubio_google_fonts_v2_' . md5( get_bloginfo( 'version' ) );
	$fonts     = get_transient( $cache_key );

	if ( false === $fonts ) {
		if ( ! class_exists( 'WP_Font_Library' ) ) {
			return new WP_Error( 'kubio_google_fonts_unavailable', __( 'The WordPress font library is not available.', 'kubio' ), array( 'status' => 404 ) );
		}

		$collection = WP_Font_Library::get_instance()->get_font_collection( 'google-fonts' );
		if ( ! $collection ) {
			return new WP_Error( 'kubio_google_fonts_unavailable', __( 'The Google Fonts collection is not registered.', 'kubio' ), array( 'status' => 404 ) );
		}

		$data = $collection->get_data();
		if ( is_wp_error( $data ) ) {
			return $data;
		}

		$fonts = array();
		foreach ( (array) ( isset( $data['font_families'] ) ? $data['font_families'] : array() ) as $font_family ) {
			$settings   = isset( $font_family['font_family_settings'] ) ? $font_family['font_family_settings'] : array();
			$name       = isset( $settings['name'] ) ? $settings['name'] : '';
			$category   = isset( $font_family['categories'][0] ) ? $font_family['categories'][0] : '';
			$font_faces = isset( $settings['fontFace'] ) && is_array( $settings['fontFace'] ) ? $settings['fontFace'] : array();

			if ( ! $name || ! $category || ! $font_faces ) {
				continue;
			}

			$fonts[] = array(
				'family'   => $name,
				'category' => $category,
				'variants' => array_values( array_unique( array_map( 'kubio_google_fonts_face_to_variant', $font_faces ) ) ),
				// an image of the family name, hosted by WordPress.org: the font picker shows it instead of loading the
				// font from Google
				'preview'  => isset( $settings['preview'] ) ? esc_url_raw( $settings['preview'] ) : '',
			);
		}

		set_transient( $cache_key, $fonts, WEEK_IN_SECONDS );
	}

	return rest_ensure_response( array( 'fonts' => $fonts ) );
}
