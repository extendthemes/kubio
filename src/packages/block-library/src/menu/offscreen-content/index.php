<?php

namespace Kubio\Blocks;

use Kubio\Core\Blocks\BlockBase;
use Kubio\Core\Registry;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class MenuOffscreenContent extends BlockBase {
}

Registry::registerBlock(
	__DIR__,
	MenuOffscreenContent::class
);
