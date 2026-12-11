<?php

namespace Kubio\Core\StyleManager\Props;

use Kubio\Core\LodashBasic;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Position — CSS `position` renderer.
 *
 * Bucket shape: a bare string `'static' | 'relative' | 'absolute' |
 * 'fixed' | 'sticky'`, OR `{ value: 'relative' }` for shape consistency
 * with the value/unit family. Anything outside the allowed enum is
 * silently dropped (matches kubio's "unknown bucket → no-op" pattern
 * elsewhere).
 *
 * No Config-based default — position is a pure state-driven prop, so
 * `unset` means "let the cascade decide" rather than "apply a default
 * value". A `'static'` author-set value DOES emit, so authors can
 * explicitly reset a position from a base/desktop override.
 */
class Position extends PropertyBase {

	private static $allowed = array( 'static', 'relative', 'absolute', 'fixed', 'sticky' );

	public function parse( $value, $options ) {
		if ( is_array( $value ) ) {
			$resolved = LodashBasic::get( $value, 'value', '' );
		} else {
			$resolved = $value;
		}
		if ( ! is_string( $resolved ) || $resolved === '' ) {
			return array();
		}
		if ( ! in_array( $resolved, self::$allowed, true ) ) {
			return array();
		}
		return array( 'position' => $resolved );
	}
}
