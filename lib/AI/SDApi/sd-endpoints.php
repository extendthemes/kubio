<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action(
	'rest_api_init',
	function () {
		$namespace = 'kubio/v1';

		register_rest_route(
			$namespace,
			'/ai/ai-search-images',
			array(
				'methods'             => 'POST',
				'callback'            => 'kubio_ai_search_images',
				'permission_callback' => function () {
					return current_user_can( 'edit_theme_options' );
				},
			)
		);

		register_rest_route(
			$namespace,
			'/ai/save-image',
			array(
				'methods'             => 'POST',
				'callback'            => 'kubio_ai_save_image',
				'permission_callback' => function () {
					return current_user_can( 'edit_theme_options' );
				},
			)
		);
	}
);


function kubio_ai_search_images( WP_REST_Request $request ) {
	$image_generate = new Kubio\Ai\KubioImageSearch();

	return $image_generate->search(
		$request,
		array( 'api_dummy_response' => true )
	);
}

function kubio_ai_save_image( WP_REST_Request $request ) {
	$image_generate = new Kubio\Ai\KubioImageSearch();

	return $image_generate->save(
		$request
	);
}
