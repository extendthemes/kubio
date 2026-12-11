<?php

namespace Kubio\Blocks;

use Kubio\Core\Blocks\BlockBase;
use Kubio\Core\Registry;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class SpacerBlock extends BlockBase {


	const CONTAINER = 'container';
}

Registry::registerBlock( __DIR__, SpacerBlock::class );
