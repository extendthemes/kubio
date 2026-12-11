<?php

namespace Kubio\Core;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class InnerBlocks {
	function __construct( $separators ) {}
	function __toString() {
		return '<InnerBlocks/>';
	}
}
