<?php

namespace Kubio\Core\StyleManager\Props;

use Kubio\Core\LodashBasic;
use Kubio\Core\StyleManager\ParserUtils;

/**
 * AspectRatio — CSS `aspect-ratio`: a box's shape as width / height ("4/3", "16/9", "1"), its height following its
 * width; a picture keeps the box's shape and its object-fit decides what of it shows (Image › Dimensions).
 *
 * Bucket shape: a string ("4/3") OR `{ value: "4/3" }`. "auto" or empty draws nothing (the element's own shape);
 * anything but numbers over numbers is dropped. JS twin: style-manager's styles/aspect-ratio.js.
 */
class AspectRatio extends PropertyBase {

	public function parse( $value, $options ) {
		$resolved = is_array( $value ) ? LodashBasic::get( $value, 'value', '' ) : $value;
		if ( ! ParserUtils::isNotEmptyButCanBeZero( $resolved ) || ! is_string( $resolved ) && ! is_numeric( $resolved ) ) {
			return array();
		}
		$resolved = trim( (string) $resolved );
		if ( ! preg_match( '/^\d+(\.\d+)?(\s*\/\s*\d+(\.\d+)?)?$/', $resolved ) ) {
			return array();
		}
		return array( 'aspect-ratio' => preg_replace( '/\s+/', '', $resolved ) );
	}
}
