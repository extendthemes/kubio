// Background patterns: a layer in the background wrapper, `<div class="kubio-bgp kubio-bgp-<name> …" style="--kubio-bgp-<key>:…">`,
// drawn by block-library's _bg-patterns.scss (written from patterns.json by bin/gen-bg-patterns.js). The value kept in
// a block's background is `pattern: { enabled, name, vars: { key: value }, options: { key: value } }`: vars become
// custom properties, options classes (`kubio-bgp-<key>-<value>`). PHP twin: Kubio\Core\Background\BackgroundPattern.
// the data written from patterns.json by bin/gen-bg-patterns.js, its labels translated
import patterns from './patterns.js';

const NAME = /^[a-z0-9-]+$/;
// a value is one CSS value: no declaration, block, markup, entity, escape or outside address
const UNSAFE = /[;{}<>&"'\\]|url\s*\(|expression\s*\(|javascript:|@import/i;

const bgPatterns = patterns;

const bgPatternById = ( id ) =>
	patterns.patterns.find( ( pattern ) => pattern.id === id );

/**
 * The layer a pattern value draws, or null when it draws none.
 *
 * @param {Object} value the background's `pattern`
 * @return {{className: string[], style: Object<string, string>}|null} the layer's classes and custom properties
 */
const bgPatternLayer = ( value ) => {
	if ( ! value || ! value.enabled || ! NAME.test( value.name || '' ) ) {
		return null;
	}
	const className = [ 'kubio-bgp', `kubio-bgp-${ value.name }` ];
	const options = value.options || {};
	Object.keys( options ).forEach( ( key ) => {
		const option = String( options[ key ] ?? '' );
		if ( NAME.test( key ) && NAME.test( option ) ) {
			className.push( `kubio-bgp-${ key }-${ option }` );
		}
	} );
	const style = {};
	const vars = value.vars || {};
	Object.keys( vars ).forEach( ( key ) => {
		const v = String( vars[ key ] ?? '' ).trim();
		if (
			NAME.test( key ) &&
			v !== '' &&
			v.length <= 200 &&
			! UNSAFE.test( v )
		) {
			style[ `--kubio-bgp-${ key }` ] = v;
		}
	} );
	return { className, style };
};

/**
 * A pattern's value as CSS: Adrian's template for the pattern ( patterns.json, the options' variants applied ) with the
 * value's vars and options read in, the pattern's custom properties too ( a linear's color space ). Null when the
 * pattern draws in parts ( a mask over a color: hex ).
 *
 * @param {Object} value { name, vars, options } ( a background's `pattern` shape )
 * @return {Object|null} the css, by property ( background-image, background-size… ), with `opacity` and `filter` read
 */
const bgPatternCss = ( value ) => {
	const pattern = value && bgPatternById( value.name );
	if ( ! pattern || pattern.parts ) {
		return null;
	}
	const values = {
		...Object.fromEntries(
			patterns.shared.map( ( param ) => [ param.key, param.default ] )
		),
		...( pattern.defaults || {} ),
		...( value.vars || {} ),
		...( value.options || {} ),
	};
	let css = { ...( pattern.css || {} ) };
	Object.entries( pattern.variants || {} ).forEach(
		( [ variant, change ] ) => {
			const [ key, option ] = variant.split( /-(.+)/ );
			if ( values[ key ] === option ) {
				css = { ...css, ...( change.css || {} ) };
			}
		}
	);
	const resolved = {};
	Object.entries( css ).forEach( ( [ property, template ] ) => {
		if ( property.startsWith( '--' ) ) {
			return;
		}
		resolved[ property ] = fill( template, values ).replace(
			/var\(--kubio-bgp-([a-z0-9-]+)\)/g,
			( match, key ) =>
				css[ `--kubio-bgp-${ key }` ] !== undefined
					? fill( css[ `--kubio-bgp-${ key }` ], values )
					: match
		);
	} );
	resolved.opacity = values.opacity;
	return resolved;
};

/**
 * A pattern's value as one CSS background ( bgPatternCss's background-image ): the composed gradients of the
 * background's Gradient type, written as the background gradient, no pattern layer.
 *
 * @param {Object} value { name, vars, options } ( a background's `pattern` shape )
 * @return {string} the background-image, empty when the pattern draws in parts, with a blur or an opacity
 */
const bgPatternGradient = ( value ) => {
	const css = bgPatternCss( value );
	if ( ! css ) {
		return '';
	}
	// a blur or an opacity is not a background: such a value stays a pattern
	const blurred = css.filter && ! /blur\(\s*0(px)?\s*\)/.test( css.filter );
	if ( blurred || ( css.opacity && css.opacity !== '100%' ) ) {
		return '';
	}
	return css[ 'background-image' ] || '';
};

// a preset ( patterns.json ) as one CSS background
const bgPresetGradient = ( preset ) =>
	preset
		? bgPatternGradient( {
				name: preset.pattern,
				vars: preset.vars,
				options: preset.options,
		  } )
		: '';

// a template's {key} read from the values
function fill( template, values ) {
	return String( template ).replace(
		/\{([a-z0-9-]+)\}/g,
		( _, key ) => values[ key ] ?? ''
	);
}

// the ready-made gradients ( the presets of the "gradient" group ) as background gradients
const bgGradientPresets = ( patterns.presets || [] )
	.filter( ( preset ) => preset.group === 'gradient' )
	.map( ( preset ) => ( {
		id: preset.id,
		label: preset.label,
		gradient: bgPresetGradient( preset ),
		// the value the composed gradient keeps, its settings edit it
		value: {
			name: preset.pattern,
			preset: preset.id,
			vars: { ...( preset.vars || {} ) },
			options: { ...( preset.options || {} ) },
		},
	} ) )
	.filter( ( preset ) => preset.gradient );

export {
	bgPatterns,
	bgPatternById,
	bgPatternLayer,
	bgPatternCss,
	bgPatternGradient,
	bgPresetGradient,
	bgGradientPresets,
};
