<?php

namespace Kubio\Blocks;

use Kubio\Core\Blocks\TemplatePartBlockBase;
use Kubio\Core\Registry;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class SidebarTemplatePart extends TemplatePartBlockBase {

}

Registry::registerBlock( __DIR__, SidebarTemplatePart::class );
