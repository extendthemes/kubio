<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * The Kubio logo SVG ( static/kubio-logo.svg ), through wp_kses_post() ( the SVG tags: filters/svg-kses.php ).
 *
 * @return string
 */
function kubio_get_logo_svg() {
	return wp_kses_post( KUBIO_LOGO_SVG );
}

/**
 * Prints the Kubio logo SVG, escaped.
 */
function kubio_print_logo_svg() {
	echo wp_kses_post( KUBIO_LOGO_SVG );
}

/**
 * The JavaScript of a buffered <script>…</script> ( written as a tag only for the editors' syntax highlighting ), for
 * wp_add_inline_script() / wp_print_inline_script_tag().
 */
function kubio_script_from_buffer( $buffer ) {
	return trim( preg_replace( '#^\s*<script[^>]*>|</script>\s*$#', '', (string) $buffer ) );
}

function kubio_plugin_activated() {
	$experimental_options = get_option( 'gutenberg-experiments', array() );
	if ( ! is_array( $experimental_options ) ) {
		$experimental_options = array( $experimental_options );
	}
	$experimental_options['gutenberg-navigation']         = 1;
	$experimental_options['gutenberg-widget-experiments'] = 1;

	update_option( 'gutenberg-experiments', $experimental_options );
	do_action( 'kubio/plugin_activated' );
}

function kubio_plugin_deactivated() {

	// When another Kubio plugin stays active ( free and PRO ), Deactivation::deactivate() skips the backup and cleanup.
	$run_deactivation = apply_filters( 'kubio/run_deactivation_hooks', true );

	if ( ! $run_deactivation ) {
		return;
	}

	do_action( 'kubio/plugin_deactivated' );
}

function kubio_enable_block_support() {
	add_theme_support( 'block-templates' );

	if ( ! current_theme_supports( 'align-wide' ) ) {
		add_theme_support( 'align-wide' );
	}

	if ( ! current_theme_supports( 'align-full' ) ) {
		add_theme_support( 'align-full' );
	}
}

function kubio_plugin_init() {
	require_once plugin_dir_path( __FILE__ ) . '/load.php';
	add_filter( 'kubio_is_enabled', '__return_true' );

	register_activation_hook( KUBIO_ENTRY_FILE, 'kubio_plugin_activated' );
	register_deactivation_hook( KUBIO_ENTRY_FILE, 'kubio_plugin_deactivated' );
	add_action( 'after_setup_theme', 'kubio_enable_block_support', 500 );
}

kubio_plugin_init();
