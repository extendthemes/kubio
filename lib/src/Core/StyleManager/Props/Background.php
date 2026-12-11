<?php

namespace Kubio\Core\StyleManager\Props;

use Kubio\Core\Background\BackgroundDefaults;
use Kubio\Core\LodashBasic;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Background extends PropertyBase {
	public $types;

	public function parse( $value, $options ) {

		$this->types = $this->config( 'enums.types' );

		$unsetColorOnEmpty = true;
		$defaultValue      = BackgroundDefaults::getDefaultBackground();
		$background        = new ValueProxy( $value, $defaultValue );

		$style      = array();
		$colorIsSet = false;

		if (
			$background->color
			//&& $background->type !== $this->types['GRADIENT']
		) {
			$style['backgroundColor'] = $background->color;
			$colorIsSet               = true;
		}

		if (
			! $unsetColorOnEmpty &&
			! $colorIsSet &&
			$background->type !== $this->types['GRADIENT']
		) {
			$colorIsSet = true;
		}

		switch ( $background->type ) {
			case $this->types['IMAGE']:
			case $this->types['GRADIENT']:
				// add source to image object directly, to be compatible with multiple backgrounds in the feature//
				$image   = LodashBasic::merge(
					array( 'source' => array( 'type' => $background->type ) ),
					$background->image[0]
				);
				$bgImage = new BackgroundImage( $image, $this->config( 'default' ) );

				$style = LodashBasic::merge( $style, $bgImage->toStyle() );
				break;
			case $this->types['NONE']:
				$style = LodashBasic::merge( $style, $this->getBackgroundNoneCss( $colorIsSet ) );
				break;
		}

		// layers over the background: image[1..], drawn over the main image (the first above the rest). Not under None:
		// no background at all: choosing None drops the layers; ones saved before that are not drawn
		$images = $background->image;
		$main   = in_array( $background->type, array( $this->types['IMAGE'], $this->types['GRADIENT'] ), true );
		if ( $main && is_array( $images ) && count( $images ) > 1 ) {
			$style = static::withLayers( $style, array_slice( array_values( $images ), 1 ) );
		}

		// gradient text: the background (a gradient or a picture) drawn only through the element's letters. Only with a
		// background image, so the text never turns transparent with nothing behind it. Keys written as CSS keep their
		// vendor prefix (LodashBasic::kebabCase leaves them as they are).
		if (
			$background->clip === 'text' &&
			in_array( $background->type, array( $this->types['IMAGE'], $this->types['GRADIENT'] ), true )
		) {
			$style['-webkit-background-clip'] = 'text';
			$style['backgroundClip']          = 'text';
			$style['-webkit-text-fill-color'] = 'transparent';
			// the transparent fill is inherited: a link or a word given its own color inside the text ( the editor's
			// inline color, a mark ) was drawn transparent too and vanished. They draw their own color instead ( a word
			// with a background color of its own too: its background is painted over the clipped one and hid it ).
			$style[ static::CLIP_OWN_COLOR_SELECTOR ] = array( '-webkit-text-fill-color' => 'currentColor' );
			// a heading's rotating words (the animated headline: words and letters turned, zoomed, cut by transforms
			// and their box): a text's clip draws every letter inside it flat, its pieces' transforms, opacity and
			// overflow left out — the words leaving stayed drawn over the ones coming, Clip never cut its word. The pieces that move (the words, or each
			// letter where the effect moves letters) draw the background themselves, clipped to their own letters; the words' box is a layer of its own, which the
			// heading's clip leaves out (Chromium: an isolation doesn't, a composited layer does)
			$piece = array();
			foreach ( $style as $key => $value ) {
				if ( is_string( $key ) && strpos( $key, 'background' ) === 0 && $key !== 'backgroundClip' ) {
					$piece[ $key ] = $value;
				}
			}
			$style[ static::CLIP_ANIMATED_SELECTOR ] = array_merge(
				$piece,
				array(
					'-webkit-background-clip' => 'text',
					'backgroundClip'          => 'text',
					'-webkit-text-fill-color' => 'transparent',
				)
			);
			$style[ static::CLIP_ANIMATED_BOX_SELECTOR ] = array( 'willChange' => 'transform' );
		}

		return $style;
	}

	// the animated headline's pieces that move, inside a text clipped to its background: the words, the letters of the
	// effects that move letters (animatedheadline.js: "letters"), the inner letter of rotate-2's; and their box. Twins of
	// CLIP_ANIMATED_SELECTOR and CLIP_ANIMATED_BOX_SELECTOR in styles/background/index.js
	const CLIP_ANIMATED_SELECTOR     = '& .ah-headline:not(.letters) .ah-words-wrapper b, & .ah-headline.letters:not(.rotate-2) .ah-words-wrapper i, & .ah-headline.rotate-2 .ah-words-wrapper em';
	const CLIP_ANIMATED_BOX_SELECTOR = '& .ah-words-wrapper';

	// what keeps its own color inside a text clipped to its background ( a nested rule, as Typography's holders );
	// twin of CLIP_OWN_COLOR_SELECTOR in styles/background/index.js
	const CLIP_OWN_COLOR_SELECTOR = '& a, & mark, & .has-inline-color, & span[style*="color"]';

	const LAYER_KEYS = array(
		'backgroundImage'      => 'none',
		'backgroundSize'       => 'auto',
		'backgroundPosition'   => '0% 0%',
		'backgroundRepeat'     => 'repeat',
		'backgroundAttachment' => 'scroll',
	);

	/**
	 * A noise layer (frosted grain): white speckles whose alpha follows fractal noise.
	 */
	public static function noiseImage( $noise ) {
		$opacity = isset( $noise['opacity'] ) ? floatval( $noise['opacity'] ) : 0.12;
		$freq    = isset( $noise['frequency'] ) ? floatval( $noise['frequency'] ) : 0.9;
		$svg     = "<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='" . $freq . "' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 " . $opacity . " 0 0 0 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>";

		return 'url("data:image/svg+xml,' . str_replace( array( '%', '#', '<', '>', '"' ), array( '%25', '%23', '%3C', '%3E', "'" ), $svg ) . '")';
	}

	/**
	 * A gradient layer's opacity: the alpha of each color of the gradient multiplied ( a background layer has no
	 * opacity of its own ). rgba() / rgb() ( a variable inside too ) and hex colors; color names stay. Twin of
	 * gradientWithOpacity ( styles/background/layers.js ).
	 */
	public static function gradientWithOpacity( $gradient, $opacity ) {
		if ( ! is_string( $gradient ) || $gradient === '' || ! is_numeric( $opacity ) || floatval( $opacity ) >= 1 ) {
			return $gradient;
		}
		$amount   = max( 0, floatval( $opacity ) );
		$alpha    = function ( $value ) use ( $amount ) {
			return round( $value * $amount, 3 );
		};
		$gradient = preg_replace_callback(
			'/rgba?\(((?:[^()]|\([^()]*\))*)\)/i',
			function ( $found ) use ( $alpha ) {
				$parts = explode( ',', $found[1] );
				if ( stripos( $found[0], 'rgba' ) === 0 && count( $parts ) > 1 ) {
					$value = array_pop( $parts );
					return 'rgba(' . implode( ',', $parts ) . ',' . $alpha( is_numeric( trim( $value ) ) ? floatval( $value ) : 1 ) . ')';
				}
				return 'rgba(' . $found[1] . ',' . $alpha( 1 ) . ')';
			},
			$gradient
		);
		return preg_replace_callback(
			'/#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3})\b/i',
			function ( $found ) use ( $alpha ) {
				$hex = strlen( $found[1] ) === 3 ? preg_replace( '/(.)/', '$1$1', $found[1] ) : $found[1];
				$a   = strlen( $hex ) === 8 ? hexdec( substr( $hex, 6, 2 ) ) / 255 : 1;
				return 'rgba(' . hexdec( substr( $hex, 0, 2 ) ) . ',' . hexdec( substr( $hex, 2, 2 ) ) . ',' . hexdec( substr( $hex, 4, 2 ) ) . ',' . $alpha( $a ) . ')';
			},
			$gradient
		);
	}

	public static function layerStyle( $layer ) {
		$source = isset( $layer['source'] ) && is_array( $layer['source'] ) ? $layer['source'] : array();
		$type   = isset( $source['type'] ) ? $source['type'] : 'image';
		if ( $type === 'noise' ) {
			$size = isset( $source['noise']['size'] ) ? intval( $source['noise']['size'] ) : 160;
			return array(
				'backgroundImage'  => static::noiseImage( isset( $source['noise'] ) ? $source['noise'] : array() ),
				'backgroundSize'   => $size . 'px ' . $size . 'px',
				'backgroundRepeat' => 'repeat',
			);
		}
		if ( ( $type === 'image' && empty( $source['url'] ) ) || ( $type === 'gradient' && empty( $source['gradient'] ) ) ) {
			return null;
		}
		if ( $type === 'gradient' && isset( $layer['opacity'] ) ) {
			$layer['source']['gradient'] = static::gradientWithOpacity( $source['gradient'], $layer['opacity'] );
		}
		$image = new BackgroundImage( LodashBasic::merge( array( 'position' => array( 'x' => 0, 'y' => 0 ), 'source' => array( 'url' => '', 'gradient' => '' ) ), $layer ) );

		return $image->toStyle();
	}

	/**
	 * The images in one background-image value: a composed gradient is several (a mesh's spots and its base), and the
	 * size, position, repeat and attachment lists need one value per image (CSS cycles a shorter list: the next layer's
	 * size went to a mesh's spots, tiling them). Twin of imageCount (styles/background/layers.js).
	 */
	public static function imageCount( $value ) {
		$depth  = 0;
		$count  = 1;
		$value  = (string) $value;
		$length = strlen( $value );
		for ( $i = 0; $i < $length; $i++ ) {
			$char = $value[ $i ];
			if ( '(' === $char ) {
				++$depth;
			} elseif ( ')' === $char ) {
				--$depth;
			} elseif ( ',' === $char && 0 === $depth ) {
				++$count;
			}
		}
		return $count;
	}

	/**
	 * Every property of the background as a comma list: the layers first (on top), then what the main image drew.
	 */
	public static function withLayers( $style, $layers ) {
		$lists = array();
		foreach ( static::LAYER_KEYS as $key => $fallback ) {
			$lists[ $key ] = array();
		}
		foreach ( $layers as $layer ) {
			$layerStyle = static::layerStyle( is_array( $layer ) ? $layer : array() );
			if ( ! $layerStyle ) {
				continue;
			}
			$times = static::imageCount( isset( $layerStyle['backgroundImage'] ) ? $layerStyle['backgroundImage'] : '' );
			foreach ( static::LAYER_KEYS as $key => $fallback ) {
				$value           = isset( $layerStyle[ $key ] ) && $layerStyle[ $key ] !== '' && $layerStyle[ $key ] !== null ? $layerStyle[ $key ] : $fallback;
				$lists[ $key ][] = 'backgroundImage' === $key ? $value : implode( ', ', array_fill( 0, $times, $value ) );
			}
		}
		if ( empty( $lists['backgroundImage'] ) ) {
			return $style;
		}
		$hasMain   = isset( $style['backgroundImage'] ) && $style['backgroundImage'] !== '' && $style['backgroundImage'] !== 'none';
		$mainTimes = $hasMain ? static::imageCount( $style['backgroundImage'] ) : 0;
		foreach ( static::LAYER_KEYS as $key => $fallback ) {
			if ( $hasMain ) {
				$value           = isset( $style[ $key ] ) && $style[ $key ] !== '' && $style[ $key ] !== null ? $style[ $key ] : $fallback;
				$lists[ $key ][] = 'backgroundImage' === $key ? $value : implode( ', ', array_fill( 0, $mainTimes, $value ) );
			}
			$style[ $key ] = implode( ', ', $lists[ $key ] );
		}

		return $style;
	}

	public function getBackgroundNoneCss( $colorIsSet ) {
		$computedStyle = array();
		if ( ! $colorIsSet ) {
			$computedStyle['backgroundColor'] = 'unset';
		}
		$computedStyle['backgroundImage'] = 'none';

		return $computedStyle;
	}
}
