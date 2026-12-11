import _ from 'lodash';

const LodashBasic = _;

LodashBasic.compactWithExceptions = ( array, exceptions = [] ) => {
	let index = -1;
	let resIndex = 0;

	const length = array === null ? 0 : array.length;
	const result = [];

	while ( ++index < length ) {
		const value = array[ index ];
		if ( value || exceptions.includes( value ) ) {
			result[ resIndex++ ] = value;
		}
	}
	return result;
};

// a PHP array: a JS list or a plain object
const isPhpArray = ( value ) =>
	Array.isArray( value ) || _.isPlainObject( value );
const phpCount = ( value ) =>
	Array.isArray( value ) ? value.length : Object.keys( value ).length;

/**
 * Twin of LodashBasic::mergeSkipSeqArray ( lib/src/Core/LodashBasic.php ), kept the same: objects merge deep, a
 * non-empty list replaces the list it merges into, an empty value ( [] / {} ) keeps the value under it. Empty values
 * are dropped first ( PHP's array_filter ), then the values left are merged left to right.
 *
 * @param {...(Object|Array|null)} values
 * @return {Object|Array} The merged value.
 */
LodashBasic.mergeSkipSeqArray = ( ...values ) => {
	const notNullValues = values.filter(
		( value ) => !! value && ( ! isPhpArray( value ) || phpCount( value ) )
	);

	if ( ! notNullValues.length ) {
		return {};
	}

	if ( notNullValues.length === 1 ) {
		return notNullValues[ 0 ];
	}

	// more than two values: merge them left to right, each one over the result of the ones before it
	if ( notNullValues.length > 2 ) {
		return notNullValues
			.slice( 1 )
			.reduce(
				( merged, value ) =>
					LodashBasic.mergeSkipSeqArray( merged, value ),
				notNullValues[ 0 ]
			);
	}

	const [ first, second ] = notNullValues;

	// two lists: the second one
	if ( Array.isArray( first ) && Array.isArray( second ) ) {
		return second;
	}

	const next = Array.isArray( first ) ? [ ...first ] : { ...first };
	_.forEach( second, ( secondValue, key ) => {
		const firstValue = _.get( next, [ key ], null );
		if ( isPhpArray( secondValue ) && phpCount( secondValue ) ) {
			next[ key ] = ! isPhpArray( firstValue )
				? secondValue
				: LodashBasic.mergeSkipSeqArray( firstValue, secondValue );
		} else if ( isPhpArray( firstValue ) && isPhpArray( secondValue ) ) {
			// an empty value keeps the one under it
			next[ key ] = firstValue;
		} else {
			next[ key ] = secondValue;
		}
	} );

	return next;
};

export { LodashBasic };
