<?php

use Kubio\Core\Arr;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function kubio_enqueue_frontend_assets() {

	if ( kubio_is_hybdrid_theme_iframe_preview() ) {
		return;
	}

	kubio_enqueue_frontend_scripts();
	wp_enqueue_style( 'kubio-block-library' );

	$style = array();

	//when we are inside the editor and render the content inside a post or a woo product. We don't want to add a new instance
	//of global colors or aditional css. Because it will overwrite the css from the editor
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended
	if ( ! Arr::has( $_REQUEST, '__kubio-rendered-styles' ) ) {
		$style = array(
			// colors
			kubio_render_global_colors(),
			// global Additional CSS (never printed with markup in it: CustomCss)
			\Kubio\Core\StyleManager\CustomCss::clean( kubio_get_global_data( 'additional_css' ), false ),
		);
	}
	//page css
	$style[] = kubio_get_page_css();

	wp_add_inline_style( 'kubio-block-library', implode( "\n\n", $style ) );
}

add_action( 'wp_enqueue_scripts', 'kubio_enqueue_frontend_assets' );

function kubio_get_page_css() {
	return Kubio\Core\StyleManager\StyleManager::getInstance()->render();
}

function kubio_render_page_css() {

	if ( wp_doing_ajax() || defined( 'REST_REQUEST' ) ) {
		return;
	}

	// a <style> in the content on purpose: on classic and hybrid themes this CSS is built from the blocks as the_content
	// renders them, after wp_head, so it can't be enqueued in the head; enqueued late it would print in the footer and
	// the page would show unstyled first. Block themes get it in the head ( kubio_get_page_css ). CSS holds no tags:
	// stripping them keeps a value from closing the style element
	$content = '<style type="text/css" data-name="kubio-style">' . wp_strip_all_tags( kubio_get_page_css() ) . '</style>';

	return $content;
}

add_filter(
	'style_loader_tag',
	function ( $tag, $handle ) {
		$asynced_styles = array( 'kubio-google-fonts' );

		if ( in_array( $handle, $asynced_styles, true ) ) {
			if ( strpos( $tag, ' async' ) === false ) {
				$tag = str_replace( '<link', '<link async', $tag );
			}
		}

		return $tag;
	},
	PHP_INT_MAX,
	4
);

require_once __DIR__ . '/polyfills/polyfills.php';
