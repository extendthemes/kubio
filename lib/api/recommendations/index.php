<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

require_once __DIR__ . '/contact-forms.php';
require_once __DIR__ . '/newsletter/index.php';
require_once __DIR__ . '/fluent-booking.php';
require_once __DIR__ . '/siteleads.php';
require_once __DIR__ . '/iconvert-email-marketer.php';

add_action(
	'rest_api_init',
	function () {
		$namespace = 'kubio/v1';

		register_rest_route(
			$namespace,
			'/get-recommendation-page-content-by-plugin',
			array(
				'methods'             => 'GET',
				'callback'            => 'kubio_api_get_recommendation_page_content_by_plugin',
				'permission_callback' => function () {
					return current_user_can( 'edit_theme_options' );
				},

			)
		);

		register_rest_route(
			$namespace,
			'/get-recommendations-settings',
			array(
				'methods'             => 'GET',
				'callback'            => 'kubio_api_get_recommendations_settings',
				'permission_callback' => function () {
					return current_user_can( 'edit_theme_options' );
				},
			)
		);
	}
);


function kubio_api_get_recommendation_page_content_by_plugin( WP_REST_Request $request ) {
	$plugin_slug    = $request->get_param( 'pluginSlug' );
	$page_file_name = null;
	switch ( $plugin_slug ) {
		case 'contact-form-7':
			$page_file_name = 'contact-form-page.html';
			break;
		case 'fluent-booking':
			$page_file_name = 'fluent-form-page.html';
			break;
	}
	if ( empty( $page_file_name ) ) {
		wp_send_json_error( __( 'Page content not found for given plugin', 'kubio' ), 404 );
	}

	$page_file_path = KUBIO_ROOT_DIR . '/defaults/recommendations-pages/' . $page_file_name;

	if ( ! file_exists( $page_file_path ) ) {
		wp_send_json_error( __( 'Page content not found for given plugin', 'kubio' ), 404 );
	}
	$content = file_get_contents( $page_file_path );
	wp_send_json_success( $content );
}


function kubio_api_get_recommendations_settings( WP_REST_Request $request ) {

	$settings = kubio_get_recommendations_settings();

	foreach ( array_keys( $settings ) as $key ) {
		switch ( $key ) {
			case 'contactForm':
				$settings[ $key ]['itemsList'] = kubio_get_recommendation_contact_forms();
				break;
			case 'newsletters':
				$settings[ $key ]['itemsList'] = kubio_get_recommendation_newsletters();
				break;
			case 'fluentBooking':
				$settings[ $key ]['itemsList'] = kubio_get_fluent_booking_events();
				break;
			case 'siteleads':
				$settings[ $key ]['itemsList'] = kubio_get_siteleads_widgets();
				break;
		}
	}

	return $settings;
}
