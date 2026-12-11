<?php

namespace Kubio\DemoSites;

use Kubio\Core\Arr;
use Kubio\Core\LodashBasic;
use Kubio\Core\Utils;
use Kubio\PluginsManager;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class DemoSitesRepository {

	const DEMO_SITES_TRANSIENT = 'kubio-demo-sites-repository';
	private static $instance   = null;
	public $demos              = array();
	public $demoParts          = array();
	public $pluginsStates      = null;

	// the cached list is missing or from another Kubio version: getDemoSitesList() retrieves it when it is first read
	private $stale = false;

	public function __construct() {

		$data = get_transient( self::DEMO_SITES_TRANSIENT );
		if ( $data !== false ) {
			$this->stale = Arr::get( $data, 'version' ) !== KUBIO_VERSION;
			$this->demos = $data;
		} else {
			$this->stale = true;
		}

		add_action( 'upgrader_process_complete', array( $this, 'onPluginUpgrade' ), 10, 2 );
		add_filter( 'kubio/demo-sites/list', array( $this, 'getDemoSitesList' ) );
	}

	public function onPluginUpgrade( $upgrader, $hook_extra ) {
		if ( in_array( KUBIO_ENTRY_FILE, Arr::get( $hook_extra, 'plugins', array() ) ) ) {
			delete_transient( self::DEMO_SITES_TRANSIENT );
		}
	}

	public static function getDemos( $with_internals = false ) {

		$demos = static::getInstance()->getDemoSitesList();

		if ( ! $with_internals ) {
			foreach ( $demos as $slug => $demo ) {
				if ( Arr::get( $demo, 'internal', false ) ) {
					unset( $demos[ $slug ] );
				}
			}
		}

		return $demos;
	}

	public static function getPluginsStates() {
		$demoRepository = static::getInstance();

		if ( $demoRepository->pluginsStates ) {
			return $demoRepository->pluginsStates;
		}
		// the cached list only, never a request: the editor prints these states on every load ( kubioUtilsData ). The
		// Starter Sites tab reads the list first, so it has them; with no cache the editor shows no status labels
		$demos = Arr::get( (array) $demoRepository->demos, 'demos', array() );

		$pluginsStates = array();

		foreach ( $demos as $demo ) {
			$plugins = Arr::get( $demo, 'plugins', array() );
			foreach ( $plugins as $plugin ) {
				$slug = Arr::get( $plugin, 'slug', null );
				if ( $slug && ! isset( $pluginsStates[ $slug ] ) ) {
					$pluginsStates[ $slug ] = PluginsManager::getInstance()->getPluginStatus( $slug );
				}
			}
		}

		$demoRepository->pluginsStates = $pluginsStates;

		return $pluginsStates;
	}

	/**
	 * @return DemoSitesRepository
	 */
	public static function getInstance() {
		static::load();

		return static::$instance;
	}

	public static function load() {
		if ( ! static::$instance ) {
			static::$instance = new DemoSitesRepository();
		}
	}

	/**
	 * The starter sites list. Kubio's cloud is asked for it only here, when a screen that shows or imports the starter
	 * sites reads it ( the Starter Sites tab, the demo import, the editor's import plugins list ), and the list is cached
	 * for a day: never on other admin pages.
	 */
	public function getDemoSitesList() {
		if ( $this->stale ) {
			$this->stale = false;
			$this->retrieveDemoSites( false );
		}

		return Arr::get( (array) $this->demos, 'demos', array() );
	}

	public function retrieveDemoSites( $print = true, $verifySSL = true, $scope = null ) {
		$demos = array();

		foreach ( $this->getLocalDemoSites() as $site ) {
			$slug = Arr::get( $site, 'slug', null );

			if ( $slug ) {
				$demos[ $slug ] = $site;
			}
		}

		foreach ( $this->getRemoteDemoSites( $verifySSL, $scope ) as $site ) {
			$slug = Arr::get( $site, 'slug', null );

			if ( $slug ) {
				$demos[ $slug ] = $site;
			}
		}

		// remove keys from assoc array
		$this->demos = array(
			'version' => KUBIO_VERSION,
			'demos'   => $demos,
		);

		// a failed request is cached for a few minutes only, so a later visit tries again
		set_transient( self::DEMO_SITES_TRANSIENT, $this->demos, empty( $demos ) ? 5 * MINUTE_IN_SECONDS : DAY_IN_SECONDS );

		if ( $print ) {
			wp_send_json_success( $this->demos );
		}
	}

	private function getLocalDemoSites() {
		return apply_filters( 'kubio/demo-sites/local-demos', array() );
	}

	public function getRemoteDemoSites( $verifySSL = true, $scope = null ) {
		$url = Utils::getStarterSitesURL();

		if ( ! $url ) {
			return array();
		}

		if ( $scope ) {
			$url = add_query_arg( 'scope', $scope, $url );
		}

		if ( defined( 'KUBIO_INCLUDE_TEST_TEMPLATES' ) && KUBIO_INCLUDE_TEST_TEMPLATES === true ) {
			$url = add_query_arg( 'tests', true, $url );
		}

		// only the Kubio version, so the list holds starter sites this version can import ( getCloudURL adds it )

		$response = wp_remote_get(
			$url,
			array(
				'sslverify' => $verifySSL,
			)
		);

		if ( $response instanceof \WP_Error ) {
			return array();
		}

		if ( wp_remote_retrieve_response_code( $response ) !== 200 ) {
			return array();
		}

		$body = wp_remote_retrieve_body( $response );

		$response = json_decode( $body, true );

		$demos = $response['body'];

		//quick fix convert from cloud format to kubio format to be easier to implement.
		foreach ( $demos as &$demo ) {
			$plugins    = LodashBasic::get( $demo, 'plugins', array() );
			$newPlugins = array();
			foreach ( $plugins as $pluginName => $pluginLabel ) {
				$pluginNameParts = explode( '/', $pluginName );
				if ( count( $pluginNameParts ) > 0 ) {
					$newPlugins[] = array(
						'slug'  => $pluginNameParts[0],
						'label' => $pluginLabel,
					);
				}
			}
			$demo['plugins'] = $newPlugins;
		}
		if ( json_last_error() !== JSON_ERROR_NONE ) {
			return array();
		}

		return $demos;
	}
}
