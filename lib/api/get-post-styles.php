<?php

use Kubio\Core\Utils;
use Kubio\Core\Arr;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action(
	'template_redirect',
	function () {
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended
		if ( Arr::has( $_REQUEST, '__kubio-rendered-styles' ) && Utils::canEdit() ) {
			wp_enqueue_scripts();
			$content = ob_start();
			wp_print_styles();
			$content = ob_get_clean();
			return wp_send_json_success(
				array(
					'content' => apply_filters( 'kubio/editor-rendered-styles', $content ),
				)
			);
		}
	},
	PHP_INT_MAX
);


// force display gallery ( no script required ): enqueued for the editor's rendered styles request, so it comes out of
// wp_print_styles() with the rest
function kubio_editor_rendered_styles_woocommerce_extra_style() {
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended
	if ( ! Arr::has( $_REQUEST, '__kubio-rendered-styles' ) || ! Utils::canEdit() ) {
		return;
	}

	// no file: a handle only to carry the inline style
	wp_register_style( 'kubio-editor-rendered-woocommerce-gallery', false, array(), KUBIO_VERSION );
	wp_enqueue_style( 'kubio-editor-rendered-woocommerce-gallery' );
	wp_add_inline_style( 'kubio-editor-rendered-woocommerce-gallery', '.woocommerce-product-gallery { opacity: 1 !important; }' );
}

add_action( 'wp_enqueue_scripts', 'kubio_editor_rendered_styles_woocommerce_extra_style' );
