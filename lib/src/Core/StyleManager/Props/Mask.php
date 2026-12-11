<?php

namespace Kubio\Core\StyleManager\Props;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Mask — CSS `mask-image` renderer (with the `-webkit-` twin Safari still needs).
 *
 * The element itself turns see-through where the mask's gradient is transparent: everything in it fades together and
 * what lies behind it shows through (a band dissolving into the next one), where a background overlay would only paint
 * a colour over the background.
 *
 * Bucket shape:
 *   { type: '' | 'fade' | 'custom', direction, start, image }
 *   - fade: `direction` 'to bottom' | 'to top' | 'to left' | 'to right' (fades out that way, from `start`% on),
 *     'edges-y' / 'edges-x' (both edges fade, solid between 100 - start and start), 'radial' (a vignette, solid to
 *     start% of the closest side);
 *   - custom: `image`, any CSS gradient (alpha is what counts: black shows, transparent hides).
 * An empty type writes nothing. JS twin: src/packages/style-manager/src/styles/mask.js.
 */
class Mask extends PropertyBase {

	private static $directions = array( 'to bottom', 'to top', 'to left', 'to right', 'edges-y', 'edges-x', 'radial' );

	public static function toGradient( $value ) {
		if ( ! is_array( $value ) ) {
			return '';
		}
		$type = isset( $value['type'] ) ? $value['type'] : '';
		if ( 'custom' === $type ) {
			$image = isset( $value['image'] ) ? trim( (string) $value['image'] ) : '';
			return preg_match( '/^(repeating-)?(linear|radial|conic)-gradient\(/', $image ) ? $image : '';
		}
		if ( 'fade' !== $type ) {
			return '';
		}
		$direction = isset( $value['direction'] ) ? $value['direction'] : 'to bottom';
		if ( ! in_array( $direction, self::$directions, true ) ) {
			$direction = 'to bottom';
		}
		$start = isset( $value['start'] ) && is_numeric( $value['start'] ) ? max( 0, min( 100, floatval( $value['start'] ) ) ) : 75;
		if ( 'radial' === $direction ) {
			return sprintf( 'radial-gradient(closest-side, #000 %s%%, transparent 100%%)', $start );
		}
		if ( 'edges-y' === $direction || 'edges-x' === $direction ) {
			$solid = max( 50, $start );
			$axis  = 'edges-y' === $direction ? 'to bottom' : 'to right';
			return sprintf( 'linear-gradient(%s, transparent 0%%, #000 %s%%, #000 %s%%, transparent 100%%)', $axis, 100 - $solid, $solid );
		}
		return sprintf( 'linear-gradient(%s, #000 %s%%, transparent 100%%)', $direction, $start );
	}

	public function parse( $value, $options ) {
		$gradient = self::toGradient( $value );
		if ( ! $gradient ) {
			return array();
		}
		return array(
			'-webkit-mask-image'  => $gradient,
			'mask-image'          => $gradient,
			'-webkit-mask-repeat' => 'no-repeat',
			'mask-repeat'         => 'no-repeat',
			'-webkit-mask-size'   => '100% 100%',
			'mask-size'           => '100% 100%',
		);
	}
}
