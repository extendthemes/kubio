<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * The WooCommerce store settings in the Kubio editor ( General settings > Site > WooCommerce ): the
 * options of the WooCommerce Customizer panel ( store notice, product catalog, product images, checkout ), registered
 * as site settings, so the editor reads them and its Save button saves them ( /wp/v2/settings ). WooCommerce's own
 * hooks run on the save ( e.g. the thumbnails regeneration ).
 */

/**
 * The store settings, as the WooCommerce Customizer has them: their type, default and allowed values. The ones the
 * theme or a plugin manages are left out, like the Customizer does.
 *
 * @return array[] Option name => array( type, default, enum? ).
 */
function kubio_woocommerce_store_settings_definitions() {
	$display_values = array( '', 'subcategories', 'both' );
	$field_values   = array( 'hidden', 'optional', 'required' );

	$settings = array(
		// store notice
		'woocommerce_demo_store'                         => array(
			'type'    => 'string',
			'default' => 'no',
			'enum'    => array( 'yes', 'no' ),
		),
		'woocommerce_demo_store_notice'                  => array(
			'type'    => 'string',
			'html'    => true,
			'default' => __( 'This is a demo store for testing purposes &mdash; no orders shall be fulfilled.', 'kubio' ),
		),

		// product catalog
		'woocommerce_shop_page_display'                  => array(
			'type'    => 'string',
			'default' => '',
			'enum'    => $display_values,
		),
		'woocommerce_category_archive_display'           => array(
			'type'    => 'string',
			'default' => '',
			'enum'    => $display_values,
		),
		'woocommerce_default_catalog_orderby'            => array(
			'type'    => 'string',
			'default' => 'menu_order',
			'enum'    => array( 'menu_order', 'popularity', 'rating', 'date', 'price', 'price-desc' ),
		),

		// product images
		'woocommerce_thumbnail_cropping'                 => array(
			'type'    => 'string',
			'default' => '1:1',
			'enum'    => array( '1:1', 'custom', 'uncropped' ),
		),
		'woocommerce_thumbnail_cropping_custom_width'    => array(
			'type'    => 'integer',
			'default' => 4,
		),
		'woocommerce_thumbnail_cropping_custom_height'   => array(
			'type'    => 'integer',
			'default' => 3,
		),

		// checkout
		'woocommerce_checkout_company_field'             => array(
			'type'    => 'string',
			'default' => 'optional',
			'enum'    => $field_values,
		),
		'woocommerce_checkout_address_2_field'           => array(
			'type'    => 'string',
			'default' => 'optional',
			'enum'    => $field_values,
		),
		'woocommerce_checkout_phone_field'               => array(
			'type'    => 'string',
			'default' => 'required',
			'enum'    => $field_values,
		),
		'woocommerce_checkout_highlight_required_fields' => array(
			'type'    => 'string',
			'default' => 'yes',
			'enum'    => array( 'yes', 'no' ),
		),
		'woocommerce_terms_page_id'                      => array(
			'type'    => 'integer',
			'default' => 0,
		),
		'woocommerce_checkout_privacy_policy_text'       => array(
			'type'    => 'string',
			'html'    => true,
			// WooCommerce's own text ( its translations ), the saved one when there is one
			'default' => function_exists( 'wc_get_privacy_policy_text' )
				? wc_get_privacy_policy_text( 'checkout' )
				/* translators: %s: the privacy policy page name and link */
				: sprintf( __( 'Your personal data will be used to process your order, support your experience throughout this website, and for other purposes described in our %s.', 'kubio' ), '[privacy_policy]' ),
		),
		'woocommerce_checkout_terms_and_conditions_checkbox_text' => array(
			'type'    => 'string',
			'html'    => true,
			// WooCommerce's own text ( its translations ), the saved one when there is one
			'default' => function_exists( 'wc_get_terms_and_conditions_checkbox_text' )
				? wc_get_terms_and_conditions_checkbox_text()
				/* translators: %s: the terms and conditions page name and link */
				: sprintf( __( 'I have read and agree to the website %s', 'kubio' ), '[terms]' ),
		),
	);

	// the theme or a plugin decides these ( WC_Shop_Customizer hides them then )
	if ( ! has_filter( 'loop_shop_columns' ) ) {
		$settings['woocommerce_catalog_columns'] = array(
			'type'    => 'integer',
			'default' => 4,
		);
	}
	if ( ! has_filter( 'loop_shop_per_page' ) ) {
		$settings['woocommerce_catalog_rows'] = array(
			'type'    => 'integer',
			'default' => 4,
		);
	}
	if ( ! wc_get_theme_support( 'single_image_width' ) ) {
		$settings['woocommerce_single_image_width'] = array(
			'type'    => 'integer',
			'default' => 600,
		);
	}
	if ( ! wc_get_theme_support( 'thumbnail_image_width' ) ) {
		$settings['woocommerce_thumbnail_image_width'] = array(
			'type'    => 'integer',
			'default' => 300,
		);
	}
	if ( current_user_can( 'manage_privacy_options' ) ) {
		$settings['wp_page_for_privacy_policy'] = array(
			'type'    => 'integer',
			'default' => 0,
		);
	}

	return $settings;
}

/**
 * The REST name of a store setting, prefixed: kubio_wc_<the option without woocommerce_> ( e.g. woocommerce_demo_store
 * is kubio_wc_demo_store in /wp/v2/settings ). The option itself keeps its name: it is WooCommerce's.
 *
 * @param string $option_name The option.
 * @return string
 */
function kubio_woocommerce_store_setting_rest_name( $option_name ) {
	return 'kubio_wc_' . preg_replace( '/^woocommerce_/', '', $option_name );
}

/**
 * Registers the store settings for the REST API ( the site settings ). /wp/v2/settings needs `manage_options`.
 *
 * Late on rest_api_init: WooCommerce Blocks registers some of them itself there ( the default sorting, the checkout
 * fields: the Product Collection and Checkout blocks ), under their own names; those are left as they are, the editor
 * uses whichever name the site settings have ( kubio_wc_<name> or the WooCommerce one ).
 */
function kubio_woocommerce_register_store_settings() {
	$registered = get_registered_settings();

	foreach ( kubio_woocommerce_store_settings_definitions() as $name => $definition ) {
		if ( ! empty( $registered[ $name ]['show_in_rest'] ) ) {
			continue;
		}

		$schema = array( 'type' => $definition['type'] );
		if ( isset( $definition['enum'] ) ) {
			$schema['enum'] = $definition['enum'];
		}

		// the WooCommerce Customizer sanitizers; no `default` here: it would filter the option for WooCommerce too
		// ( default_option_* ) on the sites that never saved it, the editor gets the defaults on its own
		$sanitize = 'wc_clean';
		if ( 'integer' === $definition['type'] ) {
			$sanitize = 'absint';
		} elseif ( ! empty( $definition['html'] ) ) {
			$sanitize = 'wp_kses_post';
		}

		register_setting(
			'kubio-woocommerce',
			$name,
			array(
				'type'              => $definition['type'],
				'sanitize_callback' => $sanitize,
				'show_in_rest'      => array(
					'name'   => kubio_woocommerce_store_setting_rest_name( $name ),
					'schema' => $schema,
				),
			)
		);
	}
}

/**
 * The editor side: which store settings there are ( some depend on the theme ) and the pages for the privacy policy
 * and the terms ( the ones the Customizer lists: not the cart, the checkout or the account page ).
 *
 * @return array
 */
function kubio_woocommerce_store_settings_editor_data() {
	$pages = get_pages(
		array(
			'post_type'   => 'page',
			'post_status' => 'publish,private,draft',
			// phpcs:ignore WordPressVIPMinimum.Performance.WPQueryParams.PostNotIn_exclude -- 3 pages left out of a small, editor-only pages list
			'exclude'     => array(
				wc_get_page_id( 'cart' ),
				wc_get_page_id( 'checkout' ),
				wc_get_page_id( 'myaccount' ),
			),
			'sort_order'  => 'asc',
			'sort_column' => 'post_title',
		)
	);

	$defaults = array();
	foreach ( kubio_woocommerce_store_settings_definitions() as $name => $definition ) {
		$defaults[ $name ] = $definition['default'];
	}

	return array(
		// the settings there are, and their value when the site never saved one
		'defaults' => $defaults,
		'pages'    => array_map(
			function ( $page ) {
				return array(
					'value' => $page->ID,
					'label' => $page->post_title,
				);
			},
			$pages
		),
	);
}

/**
 * A store setting value from the editor, cleaned like the registered setting ( the Customizer sanitizers ).
 *
 * @param array $definition The setting definition.
 * @param mixed $value      The value.
 * @return mixed|null The value, null when it is not allowed.
 */
function kubio_woocommerce_sanitize_store_setting( $definition, $value ) {
	if ( 'integer' === $definition['type'] ) {
		return absint( $value );
	}
	if ( ! is_scalar( $value ) ) {
		return null;
	}
	if ( isset( $definition['enum'] ) ) {
		return in_array( (string) $value, $definition['enum'], true ) ? (string) $value : null;
	}

	return empty( $definition['html'] ) ? wc_clean( $value ) : wp_kses_post( $value );
}

/**
 * The store settings sent as JSON ( `kubio_wc_preview` ), sanitized: only the known settings, by their REST or option
 * name, each cleaned by its own definition ( integer, enum, text or post HTML ). Anything else is dropped.
 *
 * @param string $json The unslashed request value.
 * @return array Option name => clean value.
 */
function kubio_woocommerce_sanitize_store_settings_json( $json ) {
	$decoded = is_string( $json ) ? json_decode( $json, true ) : null;
	if ( ! is_array( $decoded ) ) {
		return array();
	}

	$clean = array();
	foreach ( kubio_woocommerce_store_settings_definitions() as $option => $definition ) {
		$rest_name = kubio_woocommerce_store_setting_rest_name( $option );
		if ( array_key_exists( $rest_name, $decoded ) ) {
			$value = $decoded[ $rest_name ];
		} elseif ( array_key_exists( $option, $decoded ) ) {
			$value = $decoded[ $option ];
		} else {
			continue;
		}

		$value = kubio_woocommerce_sanitize_store_setting( $definition, $value );
		if ( null !== $value ) {
			$clean[ $option ] = $value;
		}
	}

	return $clean;
}

/**
 * The editor preview of the store settings not saved yet: the shop in the canvas is rendered by the server
 * ( `__kubio-rendered-content` ), the editor sends the edited settings along ( `kubio_wc_preview` ) and they are used
 * for that request only, never saved. Early ( init ): WooCommerce reads some of them while it builds the products
 * query ( columns, rows, sorting ). Only for the people who can save them.
 */
function kubio_woocommerce_preview_store_settings() {
	// phpcs:disable WordPress.Security.NonceVerification.Recommended -- a read only preview of the logged in editor
	if ( ! isset( $_REQUEST['__kubio-rendered-content'], $_REQUEST['kubio_wc_preview'] ) || ! current_user_can( 'manage_options' ) ) {
		return;
	}

	// phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- JSON: decoded and sanitized per setting by kubio_woocommerce_sanitize_store_settings_json()
	$values = kubio_woocommerce_sanitize_store_settings_json( wp_unslash( $_REQUEST['kubio_wc_preview'] ) );
	// phpcs:enable WordPress.Security.NonceVerification.Recommended

	foreach ( $values as $option => $value ) {
		add_filter(
			"pre_option_{$option}",
			function () use ( $value ) {
				return $value;
			}
		);
	}
}
