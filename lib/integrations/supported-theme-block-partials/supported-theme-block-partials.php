<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function kubio_prepare_classic_theme_block_template_parts() {
	require_once __DIR__ . '/kubio-block-header-template-part.php';
	require_once __DIR__ . '/kubio-block-footer-template-part.php';
}

add_action(
	'after_setup_theme',
	'kubio_prepare_classic_theme_block_template_parts',
	20
);

add_filter(
	str_replace( '-', '_', get_template() ) . '_theme_components',
	function ( $components ) {

		if ( class_exists( 'KubioBlockBasedHeaderTemplatePart' ) ) {
			$components['header'] = KubioBlockBasedHeaderTemplatePart::class;
		}

		if ( class_exists( 'KubioBlockBasedFooterTemplatePart' ) ) {
			$components['footer'] = KubioBlockBasedFooterTemplatePart::class;
		}

		add_action(
			'wp_footer',
			function () {
				global $kubio_force_render_partials_style;
				if ( $kubio_force_render_partials_style ) {
					kubio_enqueue_frontend_scripts();
					wp_enqueue_style( 'kubio-block-library' );

					$style = array(
						// colors
						kubio_render_global_colors(),
						// global Additional CSS (never printed with markup in it: CustomCss)
						\Kubio\Core\StyleManager\CustomCss::clean( kubio_get_global_data( 'additional_css' ), false ),
						// page css
						kubio_get_page_css(),
					);

					// an inline-only style, printed with the late styles ( print_late_styles, wp_footer 20 ), after the block library
					wp_register_style( 'kubio-supported-theme-partials', false, array( 'kubio-block-library' ), KUBIO_VERSION );
					wp_enqueue_style( 'kubio-supported-theme-partials' );
					wp_add_inline_style( 'kubio-supported-theme-partials', wp_strip_all_tags( implode( "\n", $style ) ) );
				}
			}
		);

		return $components;
	},
	100
);
