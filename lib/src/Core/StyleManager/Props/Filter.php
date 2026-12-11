<?php

namespace Kubio\Core\StyleManager\Props;

use Kubio\Core\StyleManager\ParserUtils;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * `filter` and `backdrop-filter` (the bucket's name says which): a list of filter functions, each `{ value, unit }`,
 * written in a fixed order — `{ blur: { value: 12, unit: 'px' }, saturate: { value: 180, unit: '%' } }` →
 * `blur(12px) saturate(180%)`. A backdrop filter is what glass is made of (the page behind blurred and boosted).
 * Twin: src/packages/style-manager/src/styles/filter.js.
 */
class Filter extends PropertyBase {
	const FUNCTIONS = array(
		'blur'       => 'px',
		'brightness' => '%',
		'contrast'   => '%',
		'saturate'   => '%',
		'grayscale'  => '%',
		'sepia'      => '%',
		'invert'     => '%',
		'hueRotate'  => 'deg',
		'opacity'    => '%',
	);

	public function parse( $value, $options ) {
		if ( ! is_array( $value ) ) {
			return array();
		}
		if ( ! empty( $value['none'] ) ) {
			return array( $this->name => 'none' );
		}
		$parts = array();
		foreach ( self::FUNCTIONS as $fn => $unit ) {
			if ( ! isset( $value[ $fn ] ) ) {
				continue;
			}
			$item = $value[ $fn ];
			$v    = is_array( $item ) ? ( $item['value'] ?? '' ) : $item;
			if ( ! ParserUtils::isNotEmptyButCanBeZero( $v ) ) {
				continue;
			}
			$u       = is_array( $item ) && ! empty( $item['unit'] ) ? $item['unit'] : $unit;
			$css     = $fn === 'hueRotate' ? 'hue-rotate' : $fn;
			$parts[] = "{$css}({$v}{$u})";
		}
		return count( $parts ) ? array( $this->name => join( ' ', $parts ) ) : array();
	}
}
