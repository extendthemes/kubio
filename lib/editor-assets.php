<?php

use Kubio\Core\Arr;
use Kubio\AssetsDependencyInjector;
use Kubio\Core\Utils;
use Kubio\DemoSites\DemoSitesRepository;
use Kubio\Flags;
use Kubio\Core\KubioFrontPageRevertNotice;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function kubio_override_script( $scripts, $handle, $src, $deps = array(), $ver = false, $in_footer = false ) {
	$script = $scripts->query( $handle, 'registered' );
	if ( $script ) {

		$script->src  = $src;
		$script->deps = $deps;
		$script->ver  = $ver;
		$script->args = $in_footer;

		unset( $script->extra['group'] );
		if ( $in_footer ) {
			$script->add_data( 'group', 1 );
		}
	} else {
		$scripts->add( $handle, $src, $deps, $ver, $in_footer );
	}

	if ( in_array( 'wp-i18n', $deps, true ) ) {
		$translation_path = wp_normalize_path( KUBIO_ROOT_DIR . '/languages' );
		$scripts->set_translations( $handle, 'kubio', $translation_path );
	}
}

function kubio_override_style( $styles, $handle, $src, $deps = array(), $ver = false, $media = 'all' ) {
	$style = $styles->query( $handle, 'registered' );
	if ( $style ) {
		$styles->remove( $handle );
	}
	$styles->add( $handle, $src, $deps, $ver, $media );
}

function kubio_register_kubio_scripts_scripts_dependencies( $version ) {
	$scripts = array(
		array(
			'handle' => 'fancybox',
			'deps'   => array( 'jquery' ),
			'src'    => 'fancybox/jquery.fancybox.min.js',
		),
	);

	$scripts = apply_filters( 'kubio/register_kubio_scripts_dependencies', $scripts );

	foreach ( $scripts as $script ) {
		AssetsDependencyInjector::registerKubioScriptsDependency(
			$script['handle'],
			kubio_url( "/static/{$script['src']}" ),
			$script['deps'],
			$version
		);
	}

	// alias for the core masonry script, so it is handled like the other kubio dependencies
	// ( e.g. always loaded in the editor canvas, where masonry can be toggled )
	AssetsDependencyInjector::registerKubioScriptsDependency( 'jquery-masonry', false, array( 'jquery-masonry' ), $version );
}

function kubio_register_frontend_script( $handle ) {
	add_filter(
		'kubio/frontend/scripts',
		function ( $scripts ) use ( $handle ) {

			if ( ! in_array( $handle, $scripts ) ) {
				$scripts[] = $handle;
			}

			return $scripts;
		}
	);
}

function kubio_get_frontend_scripts() {
	return apply_filters( 'kubio/frontend/scripts', array() );
}

function kubio_enqueue_frontend_scripts() {
	$scripts = apply_filters( 'kubio/frontend/scripts', array() );
	foreach ( $scripts as $handle ) {
		wp_enqueue_script( $handle );
	}
}

function kubio_register_packages_scripts() {

	$registered = array();

	$translation_path = wp_normalize_path( KUBIO_ROOT_DIR . '/languages' );

	$paths = glob( KUBIO_ROOT_DIR . 'build/*/index.js' );
	foreach ( $paths as $path ) {
		$handle       = 'kubio-' . basename( dirname( $path ) );
		$asset_file   = substr( $path, 0, - 3 ) . '.asset.php';
		$asset        = file_exists( $asset_file )
				? require $asset_file
				: null;
		$dependencies = isset( $asset['dependencies'] ) ? $asset['dependencies'] : array();

		if ( Utils::isDebug() ) {
			$version = uniqid( time() . '-' );
		} else {
			$version = isset( $asset['version'] ) ? $asset['version'] : filemtime( $path );
		}

		switch ( $handle ) {
			case 'kubio-editor':
				// wp-editor also registers the `core/interface` store ( the panels, the modals )
				array_push( $dependencies, 'wp-dom-ready', 'editor', 'wp-editor' );
				break;

			case 'kubio-format-library':
				array_push( $dependencies, 'wp-format-library' );
				break;

			case 'kubio-scripts':
				kubio_register_kubio_scripts_scripts_dependencies( $version );
				$dependencies = array_merge( $dependencies, array( 'jquery' ) );
				$dependencies = array_diff( $dependencies, array( 'wp-polyfill' ) );
				break;

			case 'kubio-frontend':
				$dependencies = array( 'kubio-scripts' );
				kubio_register_frontend_script( 'kubio-frontend' );
				break;

			case 'kubio-block-library':
				array_push( $dependencies, 'kubio-format-library' );
				break;

			case 'kubio-block-editor':
				if ( wp_script_is( 'wp-private-apis', 'registered' ) ) {
					$dependencies[] = 'wp-private-apis';
				}

				if ( wp_script_is( 'wp-experiments', 'registered' ) ) {
					$dependencies[] = 'wp-experiments';
				}
				break;

		}

		$kubio_path = substr( $path, strlen( KUBIO_ROOT_DIR ) );

		$registered[] = array(
			$handle,
			kubio_url( $kubio_path ),
			$dependencies,
			$version,
			true,
		);
	}

	foreach ( $registered as $script ) {

		if ( is_array( $script ) && count( $script ) >= 2 ) {
			$handle = $script[0];
			$deps   = $script[2];
			if ( in_array( 'wp-i18n', $deps, true ) ) {
				wp_set_script_translations( $handle, 'kubio' );
			}

			call_user_func_array( 'wp_register_script', $script );
			\wp_set_script_translations( $script[0], 'kubio', $translation_path );
			do_action( 'kubio_registered_script', $script[0], $script[3] );
		}
	}

	do_action( 'kubio_scripts_registered', $registered );
}


function kubio_replace_default_scripts( $scripts ) {

	if ( ! kubio_is_kubio_editor_page() ) {
		return;
	}

	$to_replace = array(
		'wp-block-editor' => 'block-editor',
	);

	foreach ( $to_replace as $old => $new ) {
		$script_path = KUBIO_ROOT_DIR . "/build/{$new}/index.js";
		$asset_file  = KUBIO_ROOT_DIR . "/build/{$new}/index.asset.php";

		$asset        = file_exists( $asset_file )
				? require $asset_file
				: null;
		$dependencies = isset( $asset['dependencies'] ) ? $asset['dependencies'] : array();
		$version      = isset( $asset['version'] ) ? $asset['version'] : filemtime( $script_path );

		kubio_override_script(
			$scripts,
			$old,
			kubio_url( "/build/{$new}/index.js" ),
			$dependencies,
			$version,
			true
		);
	}
}


function kubio_register_kubio_block_library_style_dependencies( $version ) {
	$styles = array(
		array(
			'handle' => 'fancybox',
			'src'    => 'fancybox/jquery.fancybox.min.css',
		),
	);

	$styles = apply_filters( 'kubio/register_block_library_style_dependencies', $styles );

	foreach ( $styles as $style ) {
		AssetsDependencyInjector::registerKubioFrontendStyleDependency(
			$style['handle'],
			kubio_url( "/static/{$style['src']}" ),
			isset( $style['deps'] ) ? $style['deps'] : array(),
			$version
		);
	}
}


function kubio_register_packages_styles() {

	$registered = array();

	foreach ( glob( KUBIO_ROOT_DIR . 'build/*/style.css' ) as $path ) {
		$handle       = 'kubio-' . basename( dirname( $path ) );
		$kubio_path   = substr( $path, strlen( KUBIO_ROOT_DIR ) );
		$version      = filemtime( $path );
		$dependencies = array();

		switch ( $handle ) {
			case 'kubio-editor':
				$dependencies = array( 'wp-edit-blocks' );
				break;

			// the kubio editor look is printed after the base styles it changes
			case 'kubio-editor-style':
				$dependencies = array( 'wp-block-editor', 'kubio-editor', 'kubio-controls', 'kubio-block-library-editor' );
				break;

			case 'kubio-format-library':
				array_push( $dependencies, 'wp-format-library' );
				break;

			case 'kubio-admin-panel':
				array_push( $dependencies, 'kubio-utils' );
				break;

			case 'kubio-ai':
				array_push( $dependencies, 'wp-components' );
				break;

			case 'kubio-block-library':
				kubio_register_kubio_block_library_style_dependencies( $version );
				break;
		}

		$registered[] = array(
			$handle,
			kubio_url( $kubio_path ),
			$dependencies,
			$version,
		);
	}

	foreach ( glob( KUBIO_ROOT_DIR . 'build/*/editor.css' ) as $path ) {
		$handle       = 'kubio-' . basename( dirname( $path ) );
		$kubio_path   = substr( $path, strlen( KUBIO_ROOT_DIR ) );
		$version      = filemtime( $path );
		$dependencies = array();

		switch ( $handle ) {
			case 'kubio-editor':
				$dependencies = array( 'wp-edit-blocks' );
				break;

			case 'kubio-block-library':
				$dependencies = array( 'kubio-icons' );
				break;
		}

		$registered[] = array(
			"{$handle}-editor",
			kubio_url( $kubio_path ),
			$dependencies,
			$version,
		);
	}

	foreach ( $registered as $style ) {

		if ( is_array( $style ) && count( $style ) >= 2 ) {

			call_user_func_array( 'wp_register_style', $style );

		}
	}

	do_action( 'kubio_styles_registered', $registered );
}


function kubio_replace_default_styles( $styles ) {

	if ( ! kubio_is_kubio_editor_page() ) {
		return;
	}

	// Editor Styles .
	kubio_override_style(
		$styles,
		'wp-block-editor',
		kubio_url( 'build/block-editor/style.css' ),
		array( 'wp-components', 'wp-editor-font' ),
		filemtime( KUBIO_ROOT_DIR . 'build/editor/style.css' )
	);
	$styles->add_data( 'wp-block-editor', 'rtl', 'replace' );
}

add_action( 'init', 'kubio_register_packages_scripts' );
add_action( 'init', 'kubio_register_packages_styles' );

add_action( 'wp_default_styles', 'kubio_replace_default_styles' );
add_action( 'wp_default_scripts', 'kubio_replace_default_scripts' );

/**
 * For themes without theme.json, core adds `wp-editor-classic-layout-styles` ( edit-post/classic.css ) as a
 * dependency of `wp-edit-blocks`. Kubio replaces the theme templates with block ( FSE ) templates, so the
 * classic default layout and margin styles conflict with the Kubio layout. Runs after core's
 * wp_default_styles ( priority 10 ) so the dependency is already registered.
 *
 * @param WP_Styles $styles
 */
function kubio_remove_classic_layout_editor_styles( $styles ) {
	if ( ! apply_filters( 'kubio/remove_classic_layout_editor_styles', true ) ) {
		return;
	}

	if ( ! isset( $styles->registered['wp-edit-blocks'] ) ) {
		return;
	}

	$edit_blocks       = $styles->registered['wp-edit-blocks'];
	$edit_blocks->deps = array_values( array_diff( $edit_blocks->deps, array( 'wp-editor-classic-layout-styles' ) ) );
}

add_action( 'wp_default_styles', 'kubio_remove_classic_layout_editor_styles', 20 );


function kubio_get_utils_inline_data() {
	global $wp_version;
	$is_wpml_active     = kubio_wpml_is_active();
	$is_polylang_active = kubio_polylang_is_active();

	return 'window.kubioUtilsData=' . wp_json_encode(
		array_merge(
			kubio_get_site_urls(),
			array(
				'defaultAssetsURL'               => kubio_url( 'static/default-assets' ),
				'staticAssetsURL'                => kubio_url( 'static' ),
				'patternsAssetsUrl'              => kubio_url( 'static/patterns' ),
				'kubioCloudPresetsUrl'           => Utils::getGlobalSnippetsURL(),
				// the sections' rhythm, a theme with the background colors only ( kubio_surface_colors, global-data.php )
				'kubioRhythmCss'                 => current_theme_supports( 'kubio_surface_colors' ) ? Utils::getRhythmCss() : '',
				'kubioCloudPresetCategoriesUrl'  => Utils::getGlobalSnippetsCategoriesURL(),
				'kubioCloudPresetTagsUrl'        => Utils::getGlobalSnippetsTagsURL(),
				'kubioCloudUrl'                  => Utils::getCloudURL(),
				'kubioRemoteContent'             => Utils::getSnippetsURL( '/globals' ),
				'kubioLocalContentFile'          => kubio_url( 'static/patterns/content-converted.json' ),
				'kubioEditorURL'                 => add_query_arg( 'page', 'kubio', admin_url( 'admin.php' ) ),
				'kubioEditorGenerateAIURL'       => add_query_arg(
					array(
						'page'                  => 'kubio',
						'generate-ai-frontpage' => 1,
						'_wpnonce'              => wp_create_nonce( 'kubio-generate-ai-frontpage' ),
					),
					admin_url( 'admin.php' )
				),
				'showFreeImagesTab'              => Utils::getIsImageHubPluginActive(),
				'iConvertEmailMarketerIsActive'	=> Utils::getIsIconvertEmailMarketerActive(),
				'patternsOnTheFly'               => ( defined( 'KUBIO_PATTERNS_ON_THE_FLY' ) && KUBIO_PATTERNS_ON_THE_FLY ) ? KUBIO_PATTERNS_ON_THE_FLY : '',
				'base_url'                       => site_url(),
				'admin_url'                      => admin_url(),
				'admin_plugins_url'              => admin_url( 'plugins.php' ),
				'demo_sites_url'                 => Utils::getStarterSitesURL(),
				'demo_parts_url'                 => Utils::getStarterPartsURL(),
				'plugins_states'                 => DemoSitesRepository::getInstance()->getPluginsStates(),
				'last_imported_starter'          => Flags::get( 'last_imported_starter' ),
				'demo_site_ajax_nonce'           => wp_create_nonce( 'kubio-ajax-demo-site-verification' ),
				'ajax_url'                       => admin_url( 'admin-ajax.php' ),
				'kubio_ajax_nonce'               => wp_create_nonce( 'kubio_ajax_nonce' ),
				'enable_starter_sites'           => apply_filters( 'kubio/starter-sites/enabled', true ),
				'wpVersion'                      => preg_replace( '/([0-9]+).([0-9]+).*/', '$1.$2', $wp_version ),
				'enable_try_online'              => Utils::isTryOnlineEnabled(),
				'supplementary_upgrade_to_pro'   => apply_filters( 'kubio/show-supplementary-upgrade-to-pro', false ),
				'kubioAIPricingURL'              => Utils::getCloudURL( '/ui-route/my-plans?purchase_ai=1' ),
				'kubioAIParallelCalls'           => apply_filters( 'kubio/ai/parallel-calls', 5 ),
				'showInternalFeatures'           => defined( '\KUBIO_INTERNAL' ) && \KUBIO_INTERNAL,
				'sectionStylesTags'              => array( 'shadow', 'flat', 'outlined', 'rounded', 'minimal' ),
				'kubio_is_ai_site_editor'        => Utils::getIsAISiteEditor(),
				'featuresVersion'                => Flags::getSetting( 'featuresVersion', 1 ),
				'allowSiteLeadsRecommendations'  => Flags::getSetting( 'allowSiteLeadsRecommendations', false ),
				'siteName'                       => get_bloginfo( 'name' ),
				'wpAdminUpgradePage'             => add_query_arg(
					array(
						'tab'  => 'pro-upgrade',
						'page' => 'kubio-get-started',
					),
					admin_url( 'admin.php' )
				),
				'adminLanguage'                  => get_user_locale(),
				'autoStartBlackWizardOnboarding' => Flags::get( 'auto_start_black_wizard_onboarding', false ),
				'importDesignIndex'              => Flags::get( 'import_design_index', null ),
				'importDesignAiStructure'        => Flags::get( 'import_design_ai_structure', null ),
				'aiWizardDescriptionOptional'    => Flags::getSetting( 'aiWizardDescriptionOptional', false ),
				'showFrontPageRevertNotice'      => KubioFrontPageRevertNotice::getShowNoticeInEditor(),
				'frontPageRevertBackupData'      => KubioFrontPageRevertNotice::getInstance()->getFrontPageBackupData(),
				'allow3rdPartyBlogOverride'      => apply_filters( 'kubio/allow_3rd_party_blog_override', true ),
				'kubioRecommendationSettings'    => (object) kubio_get_recommendations_settings(),
				'multilanguage'                  => array(
					'hasTranslator'    => $is_wpml_active || $is_polylang_active,
					'isWpmlActive'     => $is_wpml_active,
					'isPolylangActive' => $is_polylang_active,
					'polylang_add_page_translation_nonce' => wp_create_nonce( 'kubio_api_polylang_add_page_translation' ),
				),

				'bpaNonce'                       => wp_create_nonce( 'bpa_wp_nonce' ),
				// open the block settings when a block is selected: on for the sites that had Kubio ( like the old
				// inspector ), off for the new ones ( set on the first activation )
				'defaultBlockSettingsOnSelect'   => Flags::getSetting( 'kubio-show-block-settings-on-select-by-default', true ),
			),
			apply_filters( 'kubio/kubio-utils-data/extras', array() )
		)
	);
}

/**
 * The utils data reads options, transients and runs filters, so it is added only when
 * kubio-utils / kubio-admin-panel are about to be printed, not on every request ( e.g. the frontend ).
 */
function kubio_maybe_add_utils_inline_data( $to_do ) {
	foreach ( array( 'kubio-utils', 'kubio-admin-panel' ) as $handle ) {
		if ( ! in_array( $handle, $to_do, true ) ) {
			continue;
		}

		$before = wp_scripts()->get_data( $handle, 'before' );
		if ( is_array( $before ) && strpos( implode( '', $before ), 'window.kubioUtilsData=' ) !== false ) {
			continue;
		}

		wp_add_inline_script( $handle, kubio_get_utils_inline_data(), 'before' );
	}

	return $to_do;
}

add_filter( 'print_scripts_array', 'kubio_maybe_add_utils_inline_data' );

add_action(
	'kubio_registered_script',
	function ( $handle, $version ) {
		if ( $handle === 'kubio-style-manager' ) {
			// the default images' URL ( style-manager does not load kubio-utils and its kubioUtilsData ); printed in the
			// styles worker too
			wp_add_inline_script(
				$handle,
				'window.kubioStyleManagerData=' . wp_json_encode( array( 'defaultAssetsURL' => kubio_url( 'static/default-assets' ) ) ),
				'before'
			);

			wp_add_inline_script(
				$handle,
				'var _kubioStyleManagerWorkerURL=' . wp_json_encode( kubio_get_style_manager_worker_url() ),
				'before'
			);
		}
	},
	10,
	2
);

/**
 * The styles worker script URL ( kubio_print_style_manager_web_worker ). The same on the whole request: the early
 * workers and the editor scripts use one URL, so the browser fetches it once.
 *
 * @return string
 */
function kubio_get_style_manager_worker_url() {
	global $wp_version;
	static $url = null;

	if ( null === $url ) {
		$url = add_query_arg(
			array(
				'action'   => 'kubio_style_manager_web_worker',
				'_wpnonce' => wp_create_nonce( 'kubio_style_manager_web_worker_nonce' ),
				'v'        => filemtime( KUBIO_ROOT_DIR . '/defaults/style-manager-web-worker-template.js' ) . '-' . ( Utils::isDebug() ? time() : KUBIO_VERSION . '-' . $wp_version ),
			),
			admin_url( 'admin-ajax.php' )
		);
	}

	return $url;
}

/**
 * Starts the styles workers in the head, before any other script: they load ( ~0.5s in Chrome, ~2s in Firefox ) while
 * the editor scripts download and run, instead of after them. createWorkerPromise ( style-manager worker.js ) takes
 * them by name; their listeners keep whether they loaded or failed before that.
 */
function kubio_print_early_style_workers() {
	$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
	if ( ! kubio_is_kubio_editor_page() && ! ( $screen && $screen->is_block_editor() ) ) {
		return;
	}

	$names = array( 'block-style-renderer', 'block-style-renderer-dynamic' );
	ob_start();
	?>
	<script>
	( function ( url, names ) {
		if ( ! window.Worker ) {
			return;
		}
		var workers = ( window.kubioStyleWorkers = {} );
		names.forEach( function ( name ) {
			try {
				var entry = { worker: new Worker( url ), loaded: false, failed: false };
				entry.worker.addEventListener( 'message', function ( event ) {
					if ( event.data === 'WORKER_LOADED' ) {
						entry.loaded = true;
					}
				} );
				entry.worker.addEventListener( 'error', function () {
					entry.failed = true;
				} );
				workers[ name ] = entry;
			} catch ( e ) {}
		} );
	} )( <?php echo wp_json_encode( kubio_get_style_manager_worker_url() ); ?>, <?php echo wp_json_encode( $names ); ?> );
	</script>
	<?php
	wp_print_inline_script_tag( kubio_script_from_buffer( ob_get_clean() ) );
}

// before print_head_scripts ( 20 ): the first script of the page
add_action( 'admin_print_scripts', 'kubio_print_early_style_workers', 1 );

function kubio_print_style_manager_web_worker() {
	check_ajax_referer( 'kubio_style_manager_web_worker_nonce' );
	header( 'content-type: application/javascript' );

	$script = '';
	$done   = wp_scripts()->done;
	ob_start();
	wp_scripts()->done = array( 'wp-inert-polyfill', 'wp-polyfill' );
	wp_scripts()->do_items( 'kubio-style-manager' );
	wp_scripts()->done = $done;
	$script            = ob_get_clean();

	$script = preg_replace_callback(
		'#<script(.*?)>(.*?)</script>#s',
		function ( $matches ) {
			$script_attrs = Arr::get( $matches, 1, '' );
			preg_match( "#src=(\"|')(.*?)(\"|')#", $script_attrs, $attrs_match );
			$url     = Arr::get( $attrs_match, 2, '' );
			$content = trim( Arr::get( $matches, 2, '' ) );

			$result = array();

			if ( ! empty( $url ) ) {
				$result[] = sprintf( "importScripts('%s');", $url );
			}

			if ( ! empty( $content ) ) {
				$result[] = $content;
			}

			return trim( implode( "\n", $result ) ) . "\n\n";
		},
		$script
	);

	$content = file_get_contents( KUBIO_ROOT_DIR . '/defaults/style-manager-web-worker-template.js' );
	$content = str_replace( '// {{{importScriptsPlaceholder}}}', $script, $content );

	if ( ! Utils::isDebug() ) {
		header( 'Cache-control: public' );
		header( 'Last-Modified: ' . gmdate( 'D, d M Y H:i:s', time() ) . ' GMT' );
		header( 'Expires: ' . gmdate( 'D, d M Y H:i:s', time() + YEAR_IN_SECONDS ) . ' GMT' );
		header( 'Etag: ' . md5( $content ) );
	}

	// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- a JavaScript file ( the style manager web worker ) built from the plugin's own files, not HTML
	die( $content );
}

add_action( 'wp_ajax_kubio_style_manager_web_worker', 'kubio_print_style_manager_web_worker' );

// quick test for safari
add_action(
	'admin_init',
	function () {
		ob_start();
		?>
	<script>
		window.requestIdleCallback =
			window.requestIdleCallback ||
			function (cb) {
				var start = Date.now();
				return setTimeout(function () {
					cb({
						didTimeout: false,
						timeRemaining: function () {
							return Math.max(0, 50 - (Date.now() - start));
						},
					});
				}, 1);
			};

		window.cancelIdleCallback =
			window.cancelIdleCallback ||
			function (id) {
				clearTimeout(id);
			};
	</script>
		<?php

		$content = wp_strip_all_tags( ob_get_clean() );

		wp_add_inline_script( 'wp-polyfill', $content, 'after' );
	}
);

function kubio_defer_kubio_scripts( $tag, $handle, $src ) {

	if ( is_admin() ) {
		return $tag;
	}

	if ( strpos( $src, kubio_url() ) === 0 ) {
		$tag = str_replace( 'src=', 'defer src=', $tag );
	}

	return $tag;
}

add_filter( 'script_loader_tag', 'kubio_defer_kubio_scripts', 10, 3 );

function kubio_defer_kubio_styles( $tag, $handle, $href, $media ) {

	if ( is_admin() ) {
		return $tag;
	}

	$deferrable_handles = array( 'kubio-google-fonts', 'kubio-third-party-blocks' );

	if ( in_array( $handle, $deferrable_handles ) ) {
		$tag = preg_replace( "#rel='(.*?)'#", 'rel="preload" as="style" onload="this.onload=null;this.rel=\'$1\'"', $tag );
		// phpcs:ignore WordPress.WP.EnqueuedResources.NonEnqueuedStylesheet
		$tag .= "<noscript><link rel='stylesheet' href='{$href}' media='{$media}'></noscript>";
	}

	return $tag;
}

add_filter( 'style_loader_tag', 'kubio_defer_kubio_styles', 10, 4 );


add_action(
	'kubio_styles_registered',
	function ( $registered ) {
		wp_add_inline_style( 'kubio-block-library', kubio_get_shapes_css() );
	},
	10,
	1
);
