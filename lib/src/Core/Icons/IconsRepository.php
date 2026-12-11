<?php

namespace Kubio\Core\Icons;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * The Kubio icons: the SVG files in static/icons/<library>/<icon>.svg. The frontend renders them from here ( the Icon
 * element, the breadcrumb ). The editor has them in the icons lists of @kubio/constants, generated from the same files
 * ( `npm run build:icons-list`, bin/build-icons-list.js ).
 *
 * The free build ships only its libraries ( build.xml leaves the PRO folders out ), so only what is installed is served.
 */
class IconsRepository {

	const DEFAULT_ICON = 'font-awesome/star';

	/** @var array<string, string> the SVG of the icons read in this request, by name */
	private static $icons = array();

	public static function getDirectory() {
		return KUBIO_ROOT_DIR . 'static/icons/';
	}

	/**
	 * An icon name as [ library, icon ]: `font-awesome/star`, spaces around trimmed and inside turned into dashes ( the
	 * names saved by the old pickers ). Null for a name that is not "<library>/<icon>".
	 *
	 * @param string $name The icon name.
	 * @return string[]|null
	 */
	public static function parseName( $name ) {
		if ( ! is_string( $name ) ) {
			return null;
		}

		$parts = explode( '/', trim( $name ), 2 );
		if ( count( $parts ) !== 2 ) {
			return null;
		}

		$library = sanitize_file_name( $parts[0] );
		$icon    = sanitize_file_name( preg_replace( '/\s+/', '-', trim( $parts[1] ) ) );

		if ( ! $library || ! $icon ) {
			return null;
		}

		return array( $library, $icon );
	}

	/**
	 * The SVG markup of an icon, an empty string when there is no such icon.
	 *
	 * @param string $name The icon name, e.g. `font-awesome/star`.
	 * @return string
	 */
	public static function getIcon( $name ) {
		$parsed = static::parseName( $name );
		if ( ! $parsed ) {
			return '';
		}

		$key = implode( '/', $parsed );
		if ( ! isset( static::$icons[ $key ] ) ) {
			$file                  = static::getDirectory() . $parsed[0] . '/' . $parsed[1] . '.svg';
			static::$icons[ $key ] = file_exists( $file ) ? (string) file_get_contents( $file ) : '';
		}

		return static::$icons[ $key ];
	}

	/**
	 * The SVG markup of several icons, by the names asked for ( an empty string for the missing ones ).
	 *
	 * @param string[] $names The icon names.
	 * @return array<string, string>
	 */
	public static function getIcons( $names ) {
		$icons = array();
		foreach ( (array) $names as $name ) {
			if ( is_string( $name ) && '' !== $name ) {
				$icons[ $name ] = static::getIcon( $name );
			}
		}

		return $icons;
	}

	/**
	 * The installed icon libraries ( the folders in static/icons ).
	 *
	 * @return string[]
	 */
	public static function getLibraries() {
		$folders = glob( static::getDirectory() . '*', GLOB_ONLYDIR );

		return array_map( 'basename', $folders ? $folders : array() );
	}
}
