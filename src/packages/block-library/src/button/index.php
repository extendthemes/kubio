<?php

namespace Kubio\Blocks;

use Kubio\Core\Registry;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class ButtonBlock extends LinkBlock{}

Registry::registerBlock( __DIR__, ButtonBlock::class );
