<?php

namespace Kubio\Core\GlobalElements;
use Kubio\Core\Element;
use Kubio\Core\Icons\IconsRepository;
use Kubio\Core\LodashBasic;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Icon extends Element {
	public function __construct( $tag_name, $props = array(), $children = array(), $block = null ) {
		$icon = LodashBasic::get( $props, 'name', IconsRepository::DEFAULT_ICON );
		$svg  = IconsRepository::getIcon( $icon ? $icon : IconsRepository::DEFAULT_ICON );
		parent::__construct(
			Element::SPAN,
			LodashBasic::merge(
				$props,
				array(
					'className' => array( 'h-svg-icon' ),
				)
			),
			array( $svg ),
			$block
		);
	}

	public function __toString() {
		return parent::__toString();
	}
}
