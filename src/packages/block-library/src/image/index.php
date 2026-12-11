<?php

namespace Kubio\Blocks;

use Kubio\AssetsDependencyInjector;
use Kubio\Core\Blocks\BlockContainerBase;
use Kubio\Core\MediaUtils;
use Kubio\Core\Registry;
use Kubio\Core\Utils;
use Kubio\Core\LodashBasic;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class ImageBlock extends BlockContainerBase {

	const OUTER           = 'outer';
	const IMAGE           = 'image';
	const OVERLAY         = 'overlay';
	const CAPTION         = 'caption';
	const FRAME_IMAGE     = 'frameImage';
	const FRAME_CONTAINER = 'frameContainer';


	public function computed() {
		$show_caption     = $this->getAttribute( 'captionEnabled', false );
		$show_overlay     = $this->getStyle( 'background.overlay.enabled', false, array( 'styledComponent' => 'overlay' ) );
		$show_frame_image = $this->getPropByMedia( 'frame.enabled', false );
		return array(
			'showCaption'    => $show_caption,
			'showOverlay'    => $show_overlay,
			'showFrameImage' => in_array( true, $show_frame_image ),
		);
	}

	public function mapPropsToElements() {
		$frame_hide_classes = Utils::mapHideClassesByMedia(
			$this->getPropByMedia( 'frame.enabled' ),
			true
		);

		$map = array();

		$id        = \kubio_wpml_get_translated_media_id( ( $this->getAttribute( 'id' ) ) );
		$size_slug = $this->getAttribute( 'sizeSlug' );
		$align     = $this->getAttribute( 'align', 'center' );

		$attachment = MediaUtils::getAttachmentDetails( $id );

		//the wp image class is used to add the src set by WordPress, skip it for missing attachments to avoid extra queries
		$image_classes = $attachment ? array( 'wp-image-' . $this->getAttribute( 'id' ) ) : array();
		$default_img   = Utils::getDefaultAssetsURL( 'default-image.png' );
		$src           = null;
		if ( $attachment ) {
			$src = wp_get_attachment_image_url( $id, $size_slug );
		}
		if ( ! $src ) {
			$src = $this->getAttribute( 'url' );
		}
		if ( ! $src ) {
			$src = $default_img;
		}

		// The `url` attribute above is set freely by whoever edits the block and
		// never passes through WordPress' markup filtering, so the scheme is
		// validated here rather than relying on the serializer's esc_attr().
		$src = Utils::escapeUrl( $src );

		if ( ! $src ) {
			$src = $default_img;
		}

		$outer_classes = array( "size-$size_slug", $this->getAlignClasses( $align ) );

		$map[ self::OUTER ]       = array( 'className' => $outer_classes );
		$map[ self::IMAGE ]       = array(
			'alt'       => esc_attr( $this->getAttribute( 'alt', '' ) ),
			'src'       => $src,
			'className' => $image_classes,
		);
		$map[ self::FRAME_IMAGE ] = array(
			'className' => array_merge(
				$frame_hide_classes
			),
		);
		$map[ self::CAPTION ]     = array( 'innerHTML' => wp_kses_post( $this->getBlockInnerHtml() ) );

		$type = $this->getAttribute( 'link.typeOpenLink' );

		if ( $type === 'lightbox' ) {
			AssetsDependencyInjector::injectKubioFrontendStyleDependencies( 'fancybox' );
			AssetsDependencyInjector::injectKubioScriptDependencies( 'fancybox' );

		}

		return $map;
	}


	/**
	 * A picture whose width is a share of its column (Image › Dimensions › Fill, or a custom %): Kubio's frame is an
	 * inline-block that shrinks onto the picture, so a % of it was the picture's own width. At 100% (Fill) the frame is a
	 * block. Under 100% the share is the frame's, an inline-block, and the picture fills it: the frame's decoration and
	 * overlay stay on the picture, and the picture follows the text alignment as a picture in px does. (Before, the
	 * frame was a block the column's width with the picture at a share of it: a 600px picture with a 1200px frame behind
	 * it, always at the left.) Per device. Where a device has a share under 100%, every device with a width says both
	 * the frame's and the picture's again, so a phone's px isn't taken over by a desktop's share: the picture's own
	 * width !important over the share's 100%, the frame as wide as the picture (a block at 100%, an inline-block at its
	 * px or vw, held to its column by the frame's max-width; not "auto", which Kubio's Width parse drops, nor
	 * min(100%, max-content), which no browser takes: a phone's 300px stayed the desktop's 50% on Release #10). A
	 * picture with no % width anywhere keeps Kubio's frame as it was; one at 100% and no share under it, the block as
	 * before.
	 * Twin of the editor's (edit/component.js, frameOfWidths).
	 */
	public function mapDynamicStyleToElements() {
		$widths  = $this->getStyleByMedia( 'width', null, array( 'styledComponent' => self::IMAGE ) );
		$isSet   = function ( $width ) {
			return is_array( $width ) && LodashBasic::get( $width, 'value', '' ) !== '';
		};
		$isShare = function ( $width ) use ( $isSet ) {
			return $isSet( $width ) && LodashBasic::get( $width, 'unit' ) === '%' && floatval( LodashBasic::get( $width, 'value' ) ) < 100;
		};
		$shares  = false;
		$under   = false;
		foreach ( $widths as $width ) {
			if ( $isSet( $width ) && LodashBasic::get( $width, 'unit' ) === '%' ) {
				$shares = true;
			}
			if ( $isShare( $width ) ) {
				$under = true;
			}
		}
		if ( ! $shares ) {
			return array();
		}
		$frame = array();
		$image = array();
		foreach ( $widths as $media => $width ) {
			if ( ! $isSet( $width ) ) {
				continue;
			}
			$percent = LodashBasic::get( $width, 'unit' ) === '%';
			if ( ! $under ) {
				$frame[ $media ] = array( 'display' => $percent ? 'block' : 'inline-block' );
			} elseif ( $isShare( $width ) ) {
				$frame[ $media ] = array(
					'display' => 'inline-block',
					'width'   => array(
						'value' => LodashBasic::get( $width, 'value' ),
						'unit'  => '%',
					),
				);
				$image[ $media ] = array(
					'width' => array(
						'value'     => 100,
						'unit'      => '%',
						'important' => true,
					),
				);
			} else {
				$frame[ $media ] = array(
					'display' => $percent ? 'block' : 'inline-block',
					'width'   => array(
						'value' => LodashBasic::get( $width, 'value' ),
						'unit'  => LodashBasic::get( $width, 'unit' ),
					),
				);
				$image[ $media ] = array( 'width' => array_merge( $width, array( 'important' => true ) ) );
			}
		}
		$style = array( self::FRAME_CONTAINER => $frame );
		if ( $image ) {
			$style[ self::IMAGE ] = $image;
		}
		return $style;
	}

	public function getAlignClasses( $align ) {
		return sprintf( 'align-items-%s', $align ? $align : 'center' );
	}
}
Registry::registerBlock( __DIR__, ImageBlock::class );
