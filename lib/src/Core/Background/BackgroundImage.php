<?php

namespace Kubio\Core\Background;

use Kubio\Core\Element;
use Kubio\Core\ElementBase;
use Kubio\Core\Utils;
use Kubio\Core\StyleManager\Props\BackgroundImage as BackgroundImageProp;
use Kubio\Core\StyleManager\Props\Background;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class BackgroundImage extends ElementBase {
	function __construct( $value ) {
		parent::__construct( $value, BackgroundDefaults::getDefaultImage() );
	}

	function wrapperComputedStyle() {

		if ( $this->useParallaxScript() ) {
			$url                      = $this->get( '0.source.url' );
			$url                      = esc_url( (string) kubio_wpml_get_translated_media_url( $url ) );
			$style['backgroundImage'] = "url(\"$url\")";
		} else {
			$images = $this->getMergedValue();
			$image  = $images[0];

			$bg      = new Background( 'background' );
			$bgImage = new BackgroundImageProp( $image, $bg->config( 'default' ) );
			$style   = $bgImage->toStyle();
		}
		// the featured image when the post has one ( "if available" ), the chosen image otherwise
		$featured_url = $this->useFeaturedImage() ? get_the_post_thumbnail_url( null, 'full' ) : false;
		if ( $featured_url ) {
			$featured_url             = esc_url( kubio_wpml_get_translated_media_url( $featured_url ) );
			$style['backgroundImage'] = "url(\"$featured_url\")";
		}
		// the layers over the image (image[1..]), as a block's own background draws them (Props\Background::withLayers):
		// a slide's background — and a forced background layer's — is this element, and it drew its first image alone,
		// the slider's layers lost under it; not with the parallax script, which moves one picture
		if ( ! $this->useParallaxScript() && isset( $images ) && is_array( $images ) && count( $images ) > 1 ) {
			$style = Background::withLayers( $style, array_slice( array_values( $images ), 1 ) );
		}

		return $style;
	}

	function useParallaxScript() {
		return $this->get( '0.useParallax' );
	}
	function useFeaturedImage() {
		return $this->get( '0.useFeaturedImage' );
	}
	function useBackgroundLayer() {
		return $this->get( '0.forceBackgroundLayer' );
	}
	function getClasses() {
		$classes = array( 'background-layer' );
		if ( $this->useParallaxScript() ) {
			$classes[] = 'paraxify';
		}
		if ( $this->useBackgroundLayer() ) {
			$classes[] = 'forceBackgroundLayer';
		}

		return $classes;
	}

	function __toString() {
		$classes = $this->getClasses();

		$scriptData = Utils::useJSComponentProps(
			'parallax',
			array(
				'enabled' => $this->useParallaxScript(),
				'test'    => 'temp',
			)
		);

		return new Element(
			Element::DIV,
			array_merge(
				$scriptData,
				array(
					'style'     => $this->wrapperComputedStyle(),
					'className' => $classes,
				)
			)
		) . $this->parallaxLayers();
	}

	/**
	 * With parallax, the layers over the image (image[1..]) in an element of their own, over the moving picture: the
	 * block's own background draws them too, but the parallax image covers it.
	 *
	 * @return string
	 */
	public function parallaxLayers() {
		if ( ! $this->useParallaxScript() ) {
			return '';
		}
		$images = $this->getMergedValue();
		if ( ! is_array( $images ) || count( $images ) < 2 ) {
			return '';
		}
		$style = Background::withLayers( array(), array_slice( array_values( $images ), 1 ) );
		if ( empty( $style['backgroundImage'] ) ) {
			return '';
		}

		return new Element(
			Element::DIV,
			array(
				'style'     => $style,
				'className' => array( 'background-layer', 'kubio-parallax-layers' ),
			)
		) . '';
	}
}
