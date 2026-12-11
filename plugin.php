<?php

/**
 * Plugin Name: @@plugin-name@@
 * Plugin URI: https://kubiobuilder.com
 * Description: Using the power of AI, Kubio gives you a head start by generating a first draft of your website, which you can further customize to your liking.
 * Author: ExtendThemes
 * Author URI: https://extendthemes.com
 * Version: @@buildversion@@
 * License: GPLv3 or later
 * License URI: https://www.gnu.org/licenses/gpl-3.0.en.html
 * Text Domain: kubio
 * Domain Path: /languages
 * Requires PHP: 7.4
 * Requires at least: 7.0
 *
 */

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// Security notice about the compromised remote notification service (December 2026).
require_once __DIR__ . '/security-incident-notice/class-wporg-security-incident-notice-2026-12.php';
\WPOrg_Security_Incident_Notice_2026_12::register(
	'Kubio',
	array( 'kubio_remote_notifications', 'kubio_pro_remote_notifications' )
);

// skip loading free version if the Kubio Page Builder PRO is active
if ( ! function_exists( 'kubio_is_free_and_pro_already_active' ) ) {

	function kubio_is_free_and_pro_already_active( $base_path ) {
		$plugin_name = plugin_basename( $base_path );
		$is_free     = strpos( $plugin_name, 'pro' ) === false;

		// these two should be deleted?
		//      $flags_option = get_option( '__kubio_instance_flags' );
		//      update_option( '__kubio_instance_flags', $flags_option );

		$pro_builder_is_active = false;
		if ( $is_free ) {
			$active_plugins        = get_option( 'active_plugins' );
			$pro_builder_is_active = in_array( 'kubio-pro/plugin.php', $active_plugins );
		}

		return $is_free && $pro_builder_is_active;
	}
}
if ( kubio_is_free_and_pro_already_active( __FILE__ ) ) {
	return;
}


if ( defined( 'KUBIO_VERSION' ) ) {
	return;
}

define( 'KUBIO_VERSION', '@@buildversion@@' );
define( 'KUBIO_BUILD_NUMBER', '@@buildnumber@@' );

define( 'KUBIO_ENTRY_FILE', __FILE__ );
define( 'KUBIO_ROOT_DIR', plugin_dir_path( __FILE__ ) );
define( 'KUBIO_ROOT_URL', untrailingslashit( plugin_dir_url( __FILE__ ) ) );

define( 'KUBIO_BUILD_DIR', plugin_dir_path( __FILE__ ) . '/build' );
define( 'KUBIO_LOGO_URL', plugins_url( '/static/kubio-logo.svg', __FILE__ ) );
define( 'KUBIO_LOGO_PATH', plugin_dir_path( __FILE__ ) . '/static/kubio-logo.svg' );
define( 'KUBIO_LOGO_SVG', file_get_contents( KUBIO_LOGO_PATH ) );

define( 'KUBIO_WPML_BLOCK_DEFAULTS_ID', 'Kubio Defaults' );

if ( ! defined( 'KUBIO_CLOUD_URL' ) ) {
	define( 'KUBIO_CLOUD_URL', 'https://cloud.kubiobuilder.com' );
}

if ( ! defined( 'KUBIO_INCLUDE_TEST_SNIPPETS' ) ) {
	define( 'KUBIO_INCLUDE_TEST_SNIPPETS', false );
}

// Build time feature flags, the tokens are replaced by the build script ( see the set_version target in build.xml ).
// The tokens are kept inside strings so that an unreplaced token is still valid PHP. FILTER_VALIDATE_BOOLEAN
// resolves them to false, which is what happens when the plugin runs directly from the source folder.
// Note: wp_validate_boolean() cannot be used here, it returns true for any non empty string.
if ( ! defined( 'KUBIO_INTERNAL' ) ) {
	define( 'KUBIO_INTERNAL', filter_var( '@@internal@@', FILTER_VALIDATE_BOOLEAN ) );
}

if ( ! defined( 'KUBIO_AI_INTERNALS' ) ) {
	define( 'KUBIO_AI_INTERNALS', filter_var( '@@ai-internals@@', FILTER_VALIDATE_BOOLEAN ) );
}

if ( ! defined( 'KUBIO_CLOUD_INTERNALS' ) ) {
	define( 'KUBIO_CLOUD_INTERNALS', filter_var( '@@cloud-internals@@', FILTER_VALIDATE_BOOLEAN ) );
}


if ( ! defined( 'KUBIO_MINIMUM_WP_VERSION' ) ) {
	define( 'KUBIO_MINIMUM_WP_VERSION', '7.0' );
}


define( 'KUBIO_SLUG', dirname( plugin_basename( __FILE__ ) ) );

if ( ! function_exists( 'kubio_url' ) ) {
	function kubio_url( $path = '' ) {
		static $url;
		if ( ! $url ) {
			$url = plugins_url( '', __FILE__ );
		}
		return $url . '/' . ltrim( $path, '/' );
	}
}

/**
 * @var \Composer\Autoload\ClassLoader $kubio_autoloader ;
 */
global $kubio_autoloader;
$kubio_autoloader = require_once plugin_dir_path( __FILE__ ) . 'vendor/autoload.php';

require_once 'lib/init.php';
