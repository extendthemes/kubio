<?php

namespace Kubio\Blocks;

use Kubio\Core\Blocks\TemplatePartBlockBase;
use Kubio\Core\Registry;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class FooterTemplatePart extends TemplatePartBlockBase {


	public function mapPropsToElements() {
		$html_tag = esc_attr( $this->getAttribute( 'tagName', 'div' ) );
		return array(
			self::CONTAINER => array(
				'tag'       => $html_tag,
				'innerHTML' => $this->getContent(),
			),
		);
	}
}

Registry::registerBlock( __DIR__, FooterTemplatePart::class );
