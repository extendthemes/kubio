<?php

namespace Kubio\Core\StyleManager\Generics;

use Kubio\Core\StyleManager\ParserUtils;
use Kubio\Core\StyleManager\Props\Property;
use function is_string;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class UnitValue extends Property {
	public function __toString() {
		if ( is_string( $this->value ) ) {
			return $this->value;
		}

		return ParserUtils::toValueUnitString( $this->value, $this->default );
	}
}
