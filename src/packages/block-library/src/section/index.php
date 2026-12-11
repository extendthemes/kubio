<?php

namespace Kubio\Blocks;

use Kubio\Core\Blocks\BlockContainerBase;
use Kubio\Core\Registry;
use Kubio\Core\Styles\FlexAlign;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class SectionBlock extends BlockContainerBase {


	// move to json
	static $WidthTypesClasses = array(
		'full-width' => 'h-section-fluid-container',
		'boxed'      => 'h-section-boxed-container',
	);


	public function mapPropsToElements() {
		$verticalAlignByMedia = $this->getPropByMedia( 'verticalAlign' );
		$verticalAlignClasses = FlexAlign::getVAlignClasses( $verticalAlignByMedia );
		$width                = $this->getProp( 'width', 'boxed' );
		$map                  = array();
		$map['outer']         = array(
			'className' => $verticalAlignClasses,
		);
		$map['inner']         = array( 'className' => isset( self::$WidthTypesClasses[ $width ] ) ? self::$WidthTypesClasses[ $width ] : '' );
		return $map;
	}

	public function isPlaceholder() {
		return ! ! $this->getAttribute( 'attrs.isPlaceholder', false );
	}

	public function render( $wp_block ) {

		if ( $this->isPlaceholder() ) {
			// a PRO section added in the free version: only the editor shows it ( a card with its screenshot ), nothing
			// on the site or in its preview
			return '';
		}

		return parent::render( $wp_block );
	}
}

Registry::registerBlock( __DIR__, SectionBlock::class );
