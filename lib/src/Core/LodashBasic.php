<?php

namespace Kubio\Core;

use Kubio\Core\Arr;
use function array_map;
use function array_merge;
use function count;
use function is_array;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function array_get_value( &$array, $parents = '', $default = null, $glue = '.' ) {

	if ( ! $array || ! is_array( $array ) ) {
		return $default;
	}

	if ( is_string( $parents ) && array_key_exists( $parents, $array ) ) {
		return $array[ $parents ];
	}

	if ( ! is_array( $parents ) ) {
		if ( $parents === null ) {
			$parents = '';
		}
		$parents = explode( $glue, $parents );
	}

	$ref = &$array;

	foreach ( (array) $parents as $parent ) {
		// A null key always meant '' ( a BlockElement without a name asks for array( null, $path ) ); PHP 8.5 deprecates it.
		if ( null === $parent ) {
			$parent = '';
		}

		if ( is_array( $ref ) && array_key_exists( $parent, $ref ) ) {
			$ref = &$ref[ $parent ];
			// walk inside object
		} elseif ( is_object( $ref ) && property_exists( $ref, $parent ) ) {
			$ref = &$ref->$parent;
		} else {
			return $default;
		}
	}

	return $ref;
}

function array_set_value( array &$array, $parents, $value, $glue = '.' ) {
	if ( ! is_array( $parents ) ) {
		$parents = explode( $glue, (string) $parents );
	}

	$ref = &$array;

	foreach ( $parents as $parent ) {
		if ( isset( $ref ) && ! is_array( $ref ) ) {
			$ref = array();
		}

		$ref = &$ref[ null === $parent ? '' : $parent ];
	}

	$ref = $value;
}

function array_unset_value( &$array, $parents, $glue = '.' ) {

	if ( ! is_array( $array ) ) {
		return;
	}

	if ( ! is_array( $parents ) ) {
		$parents = explode( $glue, (string) $parents );
	}

	$key = array_shift( $parents );
	$key = null === $key ? '' : $key;

	if ( empty( $parents ) ) {
		unset( $array[ $key ] );
	} else {
		array_unset_value( $array[ $key ], $parents );
	}
}

function array_map_by_key( $array, $key ) {
	$result = array();
	array_walk(
		$array,
		function ( $partial ) use ( $result, $key ) {
			$id = array_get_value( $partial, $key, null );
			if ( $id !== null ) {
				$result[ $id ] = $partial;
			}
		}
	);

	return $result;
}

class LodashBasic {
	static function array_get_value( &$array, $parents, $default = null, $glue = '.' ) {
		return array_get_value( $array, $parents, $default, $glue );
	}

	static function has( $array, $path ) {
		return Arr::has( $array, $path );
	}

	static function set( array &$array, $parents, $value ) {
		array_set_value( $array, $parents, $value );
	}

	static function unsetValue( &$array, $parents ) {
		array_unset_value( $array, $parents );
	}

	/** Calls $iterateFn( $value, $key, $collection ) for each entry ( an object's public properties ), until it returns false. */
	static function each( $collection, $iterateFn ) {
		foreach ( is_object( $collection ) ? get_object_vars( $collection ) : $collection as $key => $value ) {
			if ( false === $iterateFn( $value, $key, $collection ) ) {
				break;
			}
		}
	}

	static function mapValues( $array, $mapper ) {
		$closure = $mapper;
		if ( is_string( $mapper ) ) {
			$closure = function ( $value ) use ( $mapper ) {
				return LodashBasic::get( $value, $mapper );
			};
		}

		return array_map( $closure, $array );
	}

	static function get( $array, $parents, $default = null ) {
		if ( $array ) {
			return array_get_value( $array, $parents, $default );
		}

		return $default;
	}

	static function find( $array, $closure ) {
		return Arr::first( $array, $closure );
	}

	/** The values $closure( $value, $key ) keeps, reindexed. */
	static function filter( $array, $closure ) {
		return array_values( Arr::where( $array, $closure ) );
	}

	static function compactWithExceptions( $array, $exceptions = array() ) {
		return \array_values(
			\array_filter(
				$array,
				function ( $input ) use ( $exceptions ) {
					$isException = in_array( $input, $exceptions, true );

					return ! ! $input || $isException;
				}
			)
		);
	}

	static function isString( $value ) {
		return is_string( $value );
	}

	static function concat( $array, ...$values ) {
		$check = function ( $value ) {
			return is_array( $value ) ? $value : array( $value );
		};

		return array_merge( $check( $array ), ...array_map( $check, $values ) );
	}

	static function merge( ...$values ) {
		$not_null_values = LodashBasic::compact( $values );
		if ( count( $not_null_values ) > 0 ) {
			return array_replace_recursive( ...$not_null_values );
		}

		return array();
	}

	/**
	 * A box shadow's `layers` is one value — a CSS box-shadow list — not entries to override one by one: wherever
	 * styles are merged (a state over the normal style, a device over desktop, a block over its defaults), the
	 * layers come whole from the last source that names them. `merge()` (array_replace_recursive) would mix a
	 * phone's one layer with desktop's second and third.
	 */
	static function keepWholeShadows( $merged, $sources ) {
		if ( ! is_array( $merged ) ) {
			return $merged;
		}
		foreach ( $merged as $key => $value ) {
			if ( ! is_array( $value ) ) {
				continue;
			}
			$sub = array();
			foreach ( $sources as $source ) {
				$sub[] = ( is_array( $source ) && isset( $source[ $key ] ) && is_array( $source[ $key ] ) ) ? $source[ $key ] : null;
			}
			if ( $key === 'boxShadow' && isset( $value['layers'] ) ) {
				foreach ( array_reverse( $sub ) as $s ) {
					if ( $s && isset( $s['layers'] ) && is_array( $s['layers'] ) && count( $s['layers'] ) ) {
						// a layer the release's control wrote holds only the field it changed (`blur` alone on Hover, on
						// a phone): it keeps the index-wise merge under it, as the release drew it (the backwards
						// compatibility list's M-01); a whole layer — every layer the list control writes — as it is
						$merged_layers = is_array( $value['layers'] ) ? array_values( $value['layers'] ) : array();
						$layers        = array_values( $s['layers'] );
						foreach ( $layers as $i => $layer ) {
							if ( ! self::isWholeShadowLayer( $layer ) && isset( $merged_layers[ $i ] ) ) {
								$layers[ $i ] = $merged_layers[ $i ];
							}
						}
						$value['layers'] = $layers;
						break;
					}
				}
			}
			$merged[ $key ] = self::keepWholeShadows( $value, $sub );
		}
		return $merged;
	}

	/** A shadow's layer naming its whole shape: x, y, blur, spread and colour (style-manager's isWholeShadowLayer). */
	static function isWholeShadowLayer( $layer ) {
		if ( ! is_array( $layer ) ) {
			return false;
		}
		foreach ( array( 'x', 'y', 'blur', 'spread', 'color' ) as $k ) {
			if ( ! isset( $layer[ $k ] ) || $layer[ $k ] === '' ) {
				return false;
			}
		}
		return true;
	}

	/** `merge()` for styles: the same, but a box shadow's layers are taken whole (keepWholeShadows). */
	static function mergeStyles( ...$values ) {
		return self::keepWholeShadows( self::merge( ...$values ), $values );
	}

	static function compact( $array ) {
		return array_values( array_filter( null === $array ? array() : $array ) );
	}

	static function mergeSkipSeqArray( ...$values ) {
		$not_null_values = LodashBasic::compact( $values );
		if ( count( $not_null_values ) > 0 ) {
			if ( count( $not_null_values ) === 1 ) {
				return $not_null_values[0];
			} else {
				// more than two values: merge them left to right, each one over the result of the ones before it
				if ( count( $not_null_values ) > 2 ) {
					$merged = array_shift( $not_null_values );
					foreach ( $not_null_values as $value ) {
						$merged = LodashBasic::mergeSkipSeqArray( $merged, $value );
					}
					return $merged;
				}

				// get the first 2 arrays to merge from parameters
				$next_arr   = array_shift( $not_null_values );
				$second_arr = array_shift( $not_null_values );

				// if arrays are not assoc use the second array
				if (
					is_array( $next_arr ) && count( $next_arr ) && ! Arr::isAssoc( $second_arr ) &&
					is_array( $second_arr ) && count( $second_arr ) && ! Arr::isAssoc( $next_arr )
				) {
					return $second_arr;
				}

				foreach ( $second_arr as $key => $second_value ) {

					$first_value = Arr::get( $next_arr, $key, null );
					if ( is_array( $second_value ) && count( $second_value ) ) {
						if ( ! is_array( $first_value ) ) {
							$next_arr[ $key ] = $second_value;
						} else {
							$next_arr[ $key ] = LodashBasic::mergeSkipSeqArray( $first_value, $second_value );
						}
					} else {
						if ( is_array( $first_value ) && is_array( $second_value ) && empty( $second_value ) ) {
							$next_arr[ $key ] = $first_value;
						} else {
							$next_arr[ $key ] = $second_value;
						}
					}
				}

				return $next_arr;
			}
		}

		return array();
	}

	static function omit( $object, $property ) {
		return Arr::except( $object, $property );
	}

	static function pick( $array, $paths ) {
		$paths_by_name = array_fill_keys( (array) $paths, true );

		return array_filter(
			$array,
			function ( $key ) use ( $paths_by_name ) {
				return isset( $paths_by_name[ $key ] );
			},
			ARRAY_FILTER_USE_KEY
		);
	}

	/**
	 * Laravel's Str::kebab ( snake() with "-" ), copied from pragmarx/ia-str 7.3.1: a "-" before each capital, then
	 * lowercase; a string that is all lowercase letters is returned as it is. Not WordPress' _wp_to_kebab_case(): that
	 * one drops the leading dashes of CSS names ( --kubio-color-1, -ms-flex ) and splits digits ( h1 → h-1 ).
	 */
	static function kebabCase( $string ) {
		static $cache = array();

		$value = strval( $string );
		if ( isset( $cache[ $value ] ) ) {
			return $cache[ $value ];
		}

		$kebab = $value;
		if ( ! ctype_lower( $kebab ) ) {
			$kebab = preg_replace( '/\s+/u', '', ucwords( $kebab ) );
			$kebab = mb_strtolower( preg_replace( '/(.)(?=[A-Z])/u', '$1-', $kebab ), 'UTF-8' );
		}

		return $cache[ $value ] = $kebab;
	}

	/**
	 * This method returns the first argument it receives.
	 *
	 * @param mixed $value Any value.
	 *
	 * @return mixed Returns `value`.
	 * @category Util
	 *
	 * @example
	 * <code>
	 * $object = ['a' => 1];
	 *
	 * identity($object) === $object;
	 * // => true
	 * </code>
	 */
	static function identity( $value ) {
		return $value;
	}

	static function uniq( $values ) {
		return array_unique( $values );
	}

	static function diff( $a1, $a2 ) {
		$r = array();
		foreach ( $a1 as $k => $v ) {
			if ( array_key_exists( $k, (array) $a2 ) ) {
				if ( is_array( $v ) ) {
					$rad = self::diff( $v, $a2[ $k ] );
					if ( count( $rad ) ) {
						$r[ $k ] = $rad;
					}
				} else {
					if ( $v != $a2[ $k ] ) {
						$r[ $k ] = $v;
					}
				}
			} else {
				$r[ $k ] = $v;
			}
		}

		return $r;
	}
}
