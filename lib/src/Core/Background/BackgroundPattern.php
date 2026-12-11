<?php

namespace Kubio\Core\Background;

use Kubio\Core\Element;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * A background pattern: a layer in the background wrapper drawn by a class (kubio-bgp-<name>) whose rule, in
 * block-library's _bg-patterns.scss, reads --kubio-bgp-* custom properties. The value is the background's `pattern`:
 * { enabled, name, vars: { key: value }, options: { key: value } } — vars become custom properties in the layer's
 * style, options classes (kubio-bgp-<key>-<value>). JS twin: style-manager's bgPatternLayer (the editor); keep the two
 * in step.
 */
class BackgroundPattern {
	const NAME = '/^[a-z0-9-]+$/';
	// a value is one CSS value: no declaration, block, markup, entity, escape or outside address
	const UNSAFE = '/[;{}<>&"\'\\\\]|url\s*\(|expression\s*\(|javascript:|@import/i';

	private $value;

	function __construct( $value ) {
		$this->value = is_array( $value ) ? $value : array();
	}

	/**
	 * The layer's classes and style, or null when it draws none.
	 */
	function layer() {
		$value = $this->value;
		$name  = isset( $value['name'] ) ? strval( $value['name'] ) : '';
		if ( empty( $value['enabled'] ) || ! preg_match( self::NAME, $name ) ) {
			return null;
		}
		$classes = array( 'kubio-bgp', 'kubio-bgp-' . $name );
		$options = isset( $value['options'] ) && is_array( $value['options'] ) ? $value['options'] : array();
		foreach ( $options as $key => $option ) {
			$option = is_scalar( $option ) ? strval( $option ) : '';
			if ( preg_match( self::NAME, strval( $key ) ) && preg_match( self::NAME, $option ) ) {
				$classes[] = 'kubio-bgp-' . $key . '-' . $option;
			}
		}
		$style = array();
		$vars  = isset( $value['vars'] ) && is_array( $value['vars'] ) ? $value['vars'] : array();
		foreach ( $vars as $key => $var ) {
			$var = is_scalar( $var ) ? trim( strval( $var ) ) : '';
			if ( preg_match( self::NAME, strval( $key ) ) && $var !== '' && strlen( $var ) <= 200 && ! preg_match( self::UNSAFE, $var ) ) {
				$style[ '--kubio-bgp-' . $key ] = $var;
			}
		}
		return array(
			'className' => $classes,
			'style'     => $style,
		);
	}

	function __toString() {
		$layer = $this->layer();
		if ( ! $layer ) {
			return '';
		}
		$props = array( 'className' => $layer['className'] );
		if ( ! empty( $layer['style'] ) ) {
			$props['style'] = $layer['style'];
		}
		return strval( new Element( Element::DIV, $props, array() ) );
	}
}
