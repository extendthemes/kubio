<?php

namespace Kubio\Core\StyleManager;

use Kubio\Core\Arr;
use Kubio\Core\LodashBasic;
use Kubio\Core\StyleManager\Props\Animation;
use Kubio\Core\StyleManager\Props\Background;
use Kubio\Core\StyleManager\Props\Border;
use Kubio\Core\StyleManager\Props\BoxShadow;
use Kubio\Core\StyleManager\Props\ColumnWidth;
use Kubio\Core\StyleManager\Props\CustomHeight;
use Kubio\Core\StyleManager\Props\Height;
use Kubio\Core\StyleManager\Props\MultipleImage;
use Kubio\Core\StyleManager\Props\Opacity;
use Kubio\Core\StyleManager\Props\Size;
use Kubio\Core\StyleManager\Props\Stroke;
use Kubio\Core\StyleManager\Props\TBLR;
use Kubio\Core\StyleManager\Props\TextShadow;
use Kubio\Core\StyleManager\Props\Transform;
use Kubio\Core\StyleManager\Props\Transition;
use Kubio\Core\StyleManager\Props\Typography;
use Kubio\Core\StyleManager\Props\Width;
use Kubio\Core\StyleManager\Props\AspectRatio;
use Kubio\Core\StyleManager\Props\Gap;
use Kubio\Core\StyleManager\Props\JustifyContent;
use Kubio\Core\StyleManager\Props\UnitValuePercentage;
use Kubio\Core\StyleManager\Props\UnitValuePx;
use Kubio\Core\StyleManager\Props\ObjectCss;
use Kubio\Core\StyleManager\Props\MaxWidth;
use Kubio\Core\StyleManager\Props\Filter;
use Kubio\Core\StyleManager\Props\Mask;
use Kubio\Core\StyleManager\Props\Position;
use Kubio\Core\StyleManager\Props\ZIndex;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class StyleParser {

	public $groups;
	public static $instance = null;

	protected function __construct() {
		$properties = array(
			new Background( 'background' ),
			new TBLR( 'padding' ),
			new TBLR( 'margin' ),
			new ColumnWidth( 'columnWidth' ),
			new CustomHeight( 'customHeight' ),
			new BoxShadow( 'boxShadow' ),
			new TextShadow( 'textShadow' ),
			new Border( 'border' ),
			new Typography( 'typography' ),
			new Size( 'size' ),
			new Transform( 'transform' ),
			new Opacity( 'opacity' ),
			new Gap( 'gap' ),
			new JustifyContent( 'justifyContent' ),
			new Width( 'width' ),
			new Height( 'height' ),
			new Stroke( 'stroke' ),
			new MultipleImage( 'multipleImage' ),
			new UnitValuePercentage( 'top' ),
			new UnitValuePercentage( 'right' ),
			new UnitValuePercentage( 'bottom' ),
			new UnitValuePercentage( 'left' ),
			new MaxWidth( 'maxWidth' ),
			new UnitValuePx( 'maxHeight' ),
			new UnitValuePx( 'minHeight' ),
			new UnitValuePx( 'minWidth' ),
			new Position( 'position' ),
			new ZIndex( 'zIndex' ),
			new ObjectCss( 'object' ),
			new AspectRatio( 'aspectRatio' ),
			new Animation( 'animation' ),
			new Transition( 'transition' ),
			new Filter( 'filter' ),
			new Filter( 'backdropFilter' ),
			new Mask( 'mask' ),
		);

		$this->groups = array();
		foreach ( $properties as $property ) {
			$this->addProperty( $property->name, $property );
		}
	}

	public static function getInstance() {
		if ( ! self::$instance ) {
			self::$instance = new StyleParser();
		}
		return self::$instance;
	}

	public function evaluateString( $value ) {
		return $value;
	}

	public function addProperty( $name, $property ) {
		$this->groups[ $name ] = $property;
	}

	public function evaluate( $value ) {
		if ( LodashBasic::isString( $value ) ) {
			return $this->evaluateString( $value );
		}
		if ( is_array( $value ) ) {
			foreach ( $value as $name => $val ) {
				$value[ $name ] = $this->evaluate( $val );
			}
		}
		return $value;
	}

	public function transform( $obj, $context, $skip_normal = false ) {
		if ( ! $obj ) {
			return;
		}
		$css = array();
		$obj = $this->filterProps( $obj );
		foreach ( array_keys( $obj ) as $prop ) {
			if ( isset( $this->groups[ $prop ] ) ) {
				$new_props = $this->groups[ $prop ]->parse( $obj[ $prop ], $context );
				$new_props = $this->evaluate( $new_props );
				$css       = LodashBasic::merge( $css, (array) $new_props );
			} else {

				if ( strpos( $prop, '--' ) === 0 ) {
					$css[ $prop ] = ParserUtils::toValueUnitString( $obj[ $prop ] );
				} else {
					if ( ! $skip_normal ) {
						if ( is_numeric( $obj[ $prop ] ) || is_string( $obj[ $prop ] ) ) {
							$css[ $prop ] = $this->evaluate( $obj[ $prop ] );
						}
					}
				}
			}
		}
		return $this->clippedTextShadow( $css );
	}

	// the selection inside a text clipped to its background that has a shadow; twin of CLIPPED_SELECTION_SELECTOR in
	// style-parser.js
	const CLIPPED_SELECTION_SELECTOR = '&::selection, & ::selection';

	/**
	 * A text shadow under letters clipped to their background ( Background: background-clip text, the fill transparent )
	 * shows through them, the letters being see-through. Drawn as a drop shadow of what the element paints instead ( the
	 * letters ), after the filter functions already there; `none` there means no functions, not no shadow. Here because
	 * only the whole style holds both the background and the shadow. Twin of clippedTextShadow ( style-parser.js ).
	 */
	public function clippedTextShadow( $css ) {
		if ( ! isset( $css['textShadow'], $css['backgroundClip'] ) || 'text' !== $css['backgroundClip'] ) {
			return $css;
		}
		$shadow = trim( preg_replace( '/\s+/', ' ', (string) $css['textShadow'] ) );
		if ( '' !== $shadow && 'none' !== $shadow ) {
			$filter        = isset( $css['filter'] ) && 'none' !== $css['filter'] ? trim( $css['filter'] ) : '';
			$css['filter'] = trim( $filter . ' drop-shadow(' . $shadow . ')' );
			// a selection over those letters: the drop shadow is of all the element paints, the selection's box too — a
			// glow around it while the text was selected, in the editor above all. The selected letters
			// take the selection's colour instead, without a box
			$css[ static::CLIPPED_SELECTION_SELECTOR ] = array(
				'backgroundColor'         => 'transparent',
				'color'                   => 'Highlight',
				'-webkit-text-fill-color' => 'Highlight',
			);
		}
		unset( $css['textShadow'] );

		return $css;
	}

	public function filterProps( $obj ) {
		$props_to_unset = array();
		if ( isset( $obj['size'] ) ) {
			$props_to_unset = array_merge(
				$props_to_unset,
				array(
					'width',
					'height',
					'minWidth',
					'minHeight',
				)
			);
		}

		Arr::forget( $obj, $props_to_unset );

		return $obj;
	}
}
