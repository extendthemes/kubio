<?php


namespace Kubio\Core\StyleManager\Props;


use Kubio\Core\LodashBasic;
use Kubio\Core\StyleManager\ParserUtils;
use function join;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class BoxShadow extends PropertyBase {
	public function parse( $value, $options ) {
		$enabled = LodashBasic::get( $value, 'enabled', false );
		if ( ! $enabled ) {
			return array(
				'boxShadow' => 'none',
			);
		}

		// Every layer, in order (a CSS box-shadow list): `layers` has always been an array, only the first was drawn.
		$layerDefault = LodashBasic::get( $this->config( 'default' ), 'layers.0', array() );
		$shadows      = array();
		// no layers ( the release's switch wrote `enabled` alone ): the default layer, as the release drew it
		$layers = (array) LodashBasic::get( $value, 'layers', array() );
		if ( ! count( $layers ) ) {
			$layers = array( array() );
		}
		foreach ( $layers as $raw ) {
			$layer = LodashBasic::merge( $layerDefault, (array) $raw );
			if ( ParserUtils::areAllNonEmpty( LodashBasic::omit( $layer, 'inset' ) ) ) {
				$shadows[] = trim( join( ' ', array( "{$layer['x']}px", "{$layer['y']}px", "{$layer['blur']}px", "{$layer['spread']}px", $layer['color'], $layer['inset'] ) ) );
			}
		}
		$style = array();
		if ( count( $shadows ) ) {
			$style['boxShadow'] = join( ', ', $shadows );
		}
		return $style;
	}
}
