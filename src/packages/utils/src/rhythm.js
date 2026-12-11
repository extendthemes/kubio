/**
 * A section rhythm: a style's sections reading `var(--uni-rhythm, <its own colour>)` (the Universall sections), the
 * colour an Additional CSS rule gives a section's place among the page's sections
 * (`.wp-block-kubio-section:nth-child(even of .wp-block-kubio-section) { --uni-rhythm: <colour>; }`). Kubio's
 * Background panel can't show a colour read through the variable, so where a section lands the colour of its place is
 * written in: the last rule its place matches, as CSS would, else its own colour.
 */
import { isArray, isPlainObject, mapValues } from 'lodash';

const MARK = 'var(--uni-rhythm,';

/** An `An+B` of `:nth-child()` (`even`, `odd`, `3`, `2n+1`, `-n+3`) as [ A, B ]; null when it isn't one. */
const nth = ( text ) => {
	const t = String( text ).replace( /\s+/g, '' ).toLowerCase();
	if ( t === 'even' || t === 'odd' ) {
		return [ 2, t === 'odd' ? 1 : 0 ];
	}
	const m = /^(?:([+-]?\d*)n)?([+-]?\d+)?$/.exec( t );
	if ( ! t || ! m ) {
		return null;
	}
	let a = 0;
	if ( t.includes( 'n' ) ) {
		const signs = { '': 1, '+': 1, '-': -1 };
		a = m[ 1 ] in signs ? signs[ m[ 1 ] ] : parseInt( m[ 1 ], 10 );
	}
	return [ a, m[ 2 ] ? parseInt( m[ 2 ], 10 ) : 0 ];
};

/**
 * The rhythm's rules in a CSS text as [ places, colour ], each place [ from the end, A, B ] of an
 * `:nth-child(An+B of .wp-block-kubio-section)` or `:nth-last-child`; a rule this doesn't read (a `:not()`) left out.
 */
export const rhythmRules = ( css = '' ) => {
	const rules = [];
	const found = String( css || '' ).matchAll(
		/\.wp-block-kubio-section(:[^{}]+)\{\s*--uni-rhythm:\s*([^;{}]+?)\s*;?\s*\}/g
	);
	for ( const [ , selector, colour ] of found ) {
		const places = [];
		for ( const [ , last, ab ] of selector.matchAll(
			/:nth-(last-)?child\(\s*([^()]+?)\s+of\s+\.wp-block-kubio-section\s*\)/g
		) ) {
			const place = nth( ab );
			if ( place ) {
				places.push( [ !! last, ...place ] );
			}
		}
		if ( places.length && ! selector.includes( ':not(' ) ) {
			rules.push( [ places, colour ] );
		}
	}
	return rules;
};

/** Whether the `at`-th of `count` sections (null: not known, a place from the end never found) is at one of the places. */
const isAt = ( places, at, count ) =>
	places.some( ( [ fromEnd, a, b ] ) => {
		if ( fromEnd && count === null ) {
			return false;
		}
		const n = fromEnd ? count - at + 1 : at;
		return a === 0 ? n === b : ( n - b ) % a === 0 && ( n - b ) / a >= 0;
	} );

/** A value with each `var(--uni-rhythm,<its own>)` (parentheses balanced) the colour the rules give that place. */
const rhythmColour = ( value, rules, at, count ) => {
	for (
		let start = value.indexOf( MARK );
		start !== -1;
		start = value.indexOf( MARK )
	) {
		const from = start + MARK.length;
		let depth = 1;
		let i = from;
		for ( ; i < value.length && depth; i++ ) {
			if ( value[ i ] === '(' ) {
				depth++;
			} else if ( value[ i ] === ')' ) {
				depth--;
			}
		}
		if ( depth ) {
			break;
		}
		let colour = value.slice( from, i - 1 ).trim();
		rules.forEach( ( [ places, ruleColour ] ) => {
			if ( isAt( places, at, count ) ) {
				colour = ruleColour;
			}
		} );
		value = value.slice( 0, start ) + colour + value.slice( i );
	}
	return value;
};

const mapStrings = ( value, fn ) => {
	if ( typeof value === 'string' ) {
		return fn( value );
	}
	if ( isArray( value ) ) {
		return value.map( ( item ) => mapStrings( item, fn ) );
	}
	if ( isPlainObject( value ) ) {
		return mapValues( value, ( item ) => mapStrings( item, fn ) );
	}
	return value;
};

const countSections = ( blocks = [] ) =>
	blocks.filter( ( block ) => block?.name === 'kubio/section' ).length;

/**
 * Blocks with the rhythm's colour written in: the top-level sections by their places (the first the `at`-th of
 * `count`, null when not known), the blocks inside each by their places among their own siblings; a block that isn't
 * a section (a hero in Kubio's header, a navigation: no rule reaches it) its own colour.
 */
export const rhythmBlocks = (
	blocks = [],
	rules = [],
	at = 1,
	count = null
) => {
	let place = at;
	return blocks.map( ( block ) => {
		const isSection = block.name === 'kubio/section';
		const here = isSection ? place++ : 0;
		const attributes = mapStrings( block.attributes, ( value ) =>
			value.includes( MARK )
				? rhythmColour( value, isSection ? rules : [], here, count )
				: value
		);
		const innerBlocks = block.innerBlocks?.length
			? rhythmBlocks(
					block.innerBlocks,
					rules,
					1,
					countSections( block.innerBlocks )
			  )
			: block.innerBlocks;
		return { ...block, attributes, innerBlocks };
	} );
};

export const rhythmCountSections = countSections;
