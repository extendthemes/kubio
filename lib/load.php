<?php

/** base */

use Kubio\CLI\CLI;
use Kubio\Core\Activation;
use Kubio\Core\Deactivation;
use Kubio\Core\KubioFrontPageRevertNotice;

use Kubio\DemoSites\DemoSites;
use Kubio\GoogleFontsLocalLoader;
use Kubio\Migrations;
use Kubio\NotificationsManager;
use Kubio\GutenbergControls;
use Kubio\Core\ThirdPartyPluginAssetLoaderInEditor;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

require_once __DIR__ . '/filters.php';
require_once __DIR__ . '/preview/index.php';
require_once __DIR__ . '/shortcodes/index.php';
require_once __DIR__ . '/global-data.php';
// blocks' own CSS and the global Additional CSS: WordPress's custom CSS rules (who may write it, no markup)
Kubio\Core\StyleManager\CustomCss::register();
require_once __DIR__ . '/shapes/index.php';
require_once __DIR__ . '/api/index.php';
require_once __DIR__ . '/editor-assets.php';
require_once __DIR__ . '/frontend.php';
require_once __DIR__ . '/add-edit-in-kubio.php';
require_once __DIR__ . '/kubio-block-library.php';
require_once __DIR__ . '/kubio-editor.php';
require_once __DIR__ . '/admin-pages/pages.php';
require_once __DIR__ . '/menu/index.php';
require_once __DIR__ . '/customizer/index.php';
require_once __DIR__ . '/recommendations/index.php';
require_once KUBIO_BUILD_DIR . '/third-party-blocks/index.php';

/** full site editing */
require_once __DIR__ . '/full-site-editing/default-template-types.php';
require_once __DIR__ . '/full-site-editing/block-templates.php';
require_once __DIR__ . '/full-site-editing/templates.php';
require_once __DIR__ . '/full-site-editing/template-parts.php';
require_once __DIR__ . '/full-site-editing/template-loader.php';
require_once __DIR__ . '/full-site-editing/full-site-editing.php';
require_once __DIR__ . '/full-site-editing/get-block-templates.php';
require_once __DIR__ . '/AI/index.php';


function kubio_load_integrations() {
	$integrations_dir = __DIR__ . '/integrations';
	$integrations     = array_diff( scandir( $integrations_dir ), array( '.', '..' ) );

	foreach ( $integrations as $integration ) {
		$integration_entry = "{$integrations_dir}/{$integration}/{$integration}.php";
		if ( file_exists( $integration_entry ) ) {
			require_once $integration_entry;
		}
	}
}

/**
 * The Kubio loader ( the animated logo ) as an iframe of static/kubio-iframe-loader.html.
 *
 * An iframe, not inline markup: a same-origin iframe paints and runs its CSS animation in its own document, so the
 * loader keeps animating while the page's main thread is busy loading and running the editor's scripts and assets
 * ( an inline CSS animation would freeze in those moments ).
 *
 * The options go to the loader page as query args ( read there with URLSearchParams ):
 * - color: the logo color ( e.g. #2271B1 ), empty for the default; white switches to the version for dark backgrounds
 * - size: the logo size ( e.g. 40px ), also the iframe size when frame_size is not given
 * - bg-color: the page background ( default transparent )
 * - message: a text shown under the logo
 * - fullscreen: '1' for the editor's full screen loader ( a dot grid background, the message on a pill )
 * - frame_size: the iframe width and height ( e.g. 100% ), not sent to the page
 *
 * The URL is escaped ( esc_url ) and the size ( esc_attr ). Print the result through wp_kses() with
 * kubio_iframe_loader_allowed_html().
 *
 * @param array $props The options above.
 * @return string The iframe HTML.
 */
function kubio_get_iframe_loader( $props = array() ) {
	// the iframe size ( e.g. 100% for a full screen loader ), the loader size by default
	$frame_size = isset( $props['frame_size'] ) ? $props['frame_size'] : null;
	unset( $props['frame_size'] );

	$params = array_merge(
		array(
			'color'    => '',
			'size'     => '40px',
			'bg-color' => 'transparent',
			'message'  => '',
		),
		$props
	);

	foreach ( $params as $key => $value ) {
		$params[ $key ] = urlencode( $value );
	}

	$url = add_query_arg( $params, kubio_url( '/static/kubio-iframe-loader.html' ) );

	$frame_size = $frame_size ? $frame_size : urldecode( $params['size'] );

	return sprintf( '<iframe style="border:none;pointer-events:none;display:block" allowtransparency="true" width="%2$s" height="%2$s" src="%1$s"></iframe>', esc_url( $url ), esc_attr( $frame_size ) );
}

/**
 * The tags and attributes the loader iframe ( kubio_get_iframe_loader ) and its wrappers use, for wp_kses() where it
 * is printed.
 *
 * @return array
 */
function kubio_iframe_loader_allowed_html() {
	return array(
		'iframe' => array(
			'style'             => true,
			'allowtransparency' => true,
			'width'             => true,
			'height'            => true,
			'src'               => true,
		),
		'span'   => array(
			'class' => true,
		),
	);
}



kubio_load_integrations();

if ( file_exists( __DIR__ . '/pro/index.php' ) ) {
	require_once __DIR__ . '/pro/index.php';
}

// our own team's tools ( not in the live product )
if ( file_exists( __DIR__ . '/internal/index.php' ) ) {
	require_once __DIR__ . '/internal/index.php';
}

Activation::load();
Deactivation::load();
DemoSites::load();
NotificationsManager::clearLeftovers();
GoogleFontsLocalLoader::registerFontResolver();
Migrations::load();
CLI::load();
GutenbergControls::load();
KubioFrontPageRevertNotice::load();
ThirdPartyPluginAssetLoaderInEditor::load();
