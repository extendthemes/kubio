<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * On Kubio templates in a third-party theme the block gap is 0 ( the theme's value kept in --old-wp-style-block-gap ).
 * Runs in wp_print_styles ( kubio/dequeue-theme-styles ), so the handle goes last in the queue, after the theme and
 * global styles, as the old wp_head print did.
 */
function kubio_3rd_party_theme_reset_block_gap_on_kubio_templates() {
	// no file: a handle only to carry the inline style
	wp_register_style( 'kubio-3rd-party-theme-reset-block-gap', false, array(), KUBIO_VERSION );
	wp_enqueue_style( 'kubio-3rd-party-theme-reset-block-gap' );
	wp_add_inline_style(
		'kubio-3rd-party-theme-reset-block-gap',
		':root { --old-wp-style-block-gap: var(--wp--style--block-gap); } body { --wp--style--block-gap: 0; }'
	);
}

add_action( 'kubio/dequeue-theme-styles', 'kubio_3rd_party_theme_reset_block_gap_on_kubio_templates' );
