<?php

namespace Kubio\Core\StyleManager\Props;

use Kubio\Core\LodashBasic;
use Kubio\Core\StyleManager\ParserUtils;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * ZIndex — CSS `z-index` renderer.
 *
 * Bucket shape: a bare integer (`5`, `-1`, `9999`) OR `{ value: N }` for
 * shape consistency with the value/unit family. The bucket key in JSON is
 * `zIndex` (camelCase, matching kubio's existing conventions in
 * MultipleImage.php and the `frameImage` config); the emitted CSS rule is
 * `z-index` (kebab).
 *
 * Empty / non-numeric values are silently dropped. `0` is preserved
 * (distinct from `null`) because `z-index: 0` is meaningful when a stacking
 * context is created elsewhere.
 */
class ZIndex extends PropertyBase {

	public function parse( $value, $options ) {
		if ( is_array( $value ) ) {
			$resolved = LodashBasic::get( $value, 'value', '' );
		} else {
			$resolved = $value;
		}
		if ( ! ParserUtils::isNotEmptyButCanBeZero( $resolved ) ) {
			return array();
		}
		if ( ! is_numeric( $resolved ) ) {
			return array();
		}
		return array( 'z-index' => (int) $resolved );
	}
}
