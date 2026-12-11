#!/usr/bin/env node
// gen-bg-patterns.js — writes block-library's _bg-patterns.scss and style-manager's bg-patterns/patterns.js from
// style-manager's bg-patterns/patterns.json.
//
//   node bin/gen-bg-patterns.js           write them
//   node bin/gen-bg-patterns.js --check   exit 1 when a file is not what this would write
//
// patterns.js is the data the code imports: patterns.json with every label and description as a literal
// __( '…', 'kubio' ), so the names people see are translated ( make-pot finds literal strings only ).
//
// Each pattern is one rule on its class: its defaults as --kubio-bgp-* custom properties (a block's layer sets only
// what it changed, in its style attribute, which wins), its css with {key} read as var(--kubio-bgp-key), and its
// option defaults drawn as the option's class would draw them. The options' classes carry a second class
// (.kubio-bgp.kubio-bgp-fade-x), so a chosen option wins over a pattern's default.
// A pattern drawn through a mask (a wave, a hex tile) draws in its `parts` (::before / ::after), so the layer's own
// mask stays the fade; `variants` ("<option>-<value>") are what an option changes, on the layer and its parts.
// A mask-* property is written with its -webkit- twin. A motion moves the layer by its transform (will-change), never
// its background: a blurred layer is drawn once and slid or turned by the compositor, not repainted every frame. A
// motion's `layer` is what it changes on the layer while it moves (shift slides a layer twice as wide), its
// `willChange` what it animates when that isn't the transform (twinkle: the opacity).

'use strict';

const fs = require( 'fs' );
const path = require( 'path' );

const ROOT = path.resolve( __dirname, '..' );
const SOURCE = path.join(
	ROOT,
	'src/packages/style-manager/src/bg-patterns/patterns.json'
);
const TARGET = path.join(
	ROOT,
	'src/packages/block-library/src/styles/partials/background/_bg-patterns.scss'
);
const TARGET_JS = path.join(
	ROOT,
	'src/packages/style-manager/src/bg-patterns/patterns.js'
);

// the keys whose text people see: written through __()
const TRANSLATED = new Set( [ 'label', 'description' ] );
const jsString = ( value ) =>
	`'${ String( value )
		.replace( /\\/g, '\\\\' )
		.replace( /'/g, "\\'" )
		.replace( /\n/g, '\\n' ) }'`;
const jsKey = ( key ) =>
	/^[A-Za-z_$][\w$]*$/.test( key ) ? key : jsString( key );
// a value as JS source, tab indented; a translated key's string as __( '…', 'kubio' )
const toJs = ( value, indent = '', key = null ) => {
	const inner = indent + '\t';
	if ( Array.isArray( value ) ) {
		return value.length
			? `[\n${ value
					.map( ( item ) => inner + toJs( item, inner ) )
					.join( ',\n' ) },\n${ indent }]`
			: '[]';
	}
	if ( value && typeof value === 'object' ) {
		// a "$comment" is for the json's readers, not the code
		const entries = Object.entries( value ).filter(
			( [ k ] ) => ! k.startsWith( '$' )
		);
		return entries.length
			? `{\n${ entries
					.map(
						( [ k, v ] ) =>
							`${ inner }${ jsKey( k ) }: ${ toJs(
								v,
								inner,
								k
							) }`
					)
					.join( ',\n' ) },\n${ indent }}`
			: '{}';
	}
	if ( typeof value === 'string' ) {
		return TRANSLATED.has( key )
			? `__( ${ jsString( value ) }, 'kubio' )`
			: jsString( value );
	}
	return JSON.stringify( value );
};

function renderJs( data ) {
	return [
		'// Written by bin/gen-bg-patterns.js from patterns.json: edit that file and run it again. The labels and',
		'// descriptions go through __() ( literal strings, so make-pot finds them ).',
		"import { __ } from '@wordpress/i18n';",
		'',
		`export default ${ toJs( data ) };`,
		'',
	].join( '\n' );
}

const kebab = ( s ) => s.replace( /[A-Z]/g, ( c ) => '-' + c.toLowerCase() );
const vars = ( css ) =>
	css.replace(
		/\{([a-z0-9-]+)\}/g,
		( _, key ) => `var(--kubio-bgp-${ key })`
	);
const mask = ( value ) => [
	`-webkit-mask-image: ${ value };`,
	`mask-image: ${ value };`,
];
const decl = ( prop, value ) =>
	/^mask/.test( prop )
		? [
				`-webkit-${ prop }: ${ vars( value ) };`,
				`${ prop }: ${ vars( value ) };`,
		  ]
		: [ `${ prop }: ${ vars( value ) };` ];
const decls = ( css = {} ) =>
	Object.entries( css ).flatMap( ( [ prop, value ] ) => decl( prop, value ) );
const PART = [
	'content: "";',
	'position: absolute;',
	'top: 0;',
	'right: 0;',
	'bottom: 0;',
	'left: 0;',
];
const rule = ( selector, lines, indent = '' ) =>
	`${ indent }${ selector } {\n${ lines
		.map( ( line ) => `${ indent }\t${ line }` )
		.join( '\n' ) }\n${ indent }}`;
const moving = ( motion ) => [
	`animation: ${ motion.animation };`,
	`will-change: ${ motion.willChange || 'transform' };`,
	...Object.entries( motion.layer || {} ).map(
		( [ prop, value ] ) => `${ kebab( prop ) }: ${ value };`
	),
];

function render( data ) {
	const sharedKeys = new Set( data.shared.map( ( p ) => p.key ) );
	const sharedDefaults = Object.fromEntries(
		data.shared
			.filter( ( p ) => p.type !== 'option' )
			.map( ( p ) => [ p.key, p.default ] )
	);
	const optionKeys = new Set(
		[ ...data.shared, ...data.patterns.flatMap( ( p ) => p.params ) ]
			.filter( ( p ) => p.type === 'option' )
			.map( ( p ) => p.key )
	);
	const out = [
		"// Written by bin/gen-bg-patterns.js from style-manager's bg-patterns/patterns.json: edit that file and run it again.",
		'',
		rule( '.kubio-bgp', [
			'position: absolute;',
			'top: 0;',
			'right: 0;',
			'bottom: 0;',
			'left: 0;',
			'z-index: 0;',
			'pointer-events: none;',
			'opacity: var(--kubio-bgp-opacity);',
		] ),
		'',
		rule( '.kubio-bgp.kubio-bgp-fade-none', mask( 'none' ) ),
		...Object.entries( data.fades ).map( ( [ name, value ] ) =>
			rule( `.kubio-bgp.kubio-bgp-fade-${ name }`, mask( value ) )
		),
		rule( '.kubio-bgp.kubio-bgp-motion-none', [ 'animation: none;' ] ),
	];
	const motions = [];
	for ( const [ name, motion ] of Object.entries( data.motions ) ) {
		motions.push(
			rule(
				`.kubio-bgp.kubio-bgp-motion-${ name }`,
				moving( motion ),
				'\t'
			)
		);
		out.push(
			`@keyframes kubio-bgp-${ name } {\n\t${ motion.keyframes }\n}`
		);
	}
	for ( const pattern of data.patterns ) {
		const defaults = { ...sharedDefaults, ...pattern.defaults };
		const lines = [];
		for ( const [ key, value ] of Object.entries( defaults ) ) {
			if ( ! optionKeys.has( key ) ) {
				lines.push( `--kubio-bgp-${ key }: ${ value };` );
			}
		}
		for ( const [ prop, value ] of Object.entries( pattern.layer || {} ) ) {
			if ( prop === 'inset' ) {
				lines.push(
					`top: ${ value };`,
					`right: ${ value };`,
					`bottom: ${ value };`,
					`left: ${ value };`
				);
			} else {
				lines.push( `${ kebab( prop ) }: ${ value };` );
			}
		}
		lines.push( ...decls( pattern.css ) );
		if ( defaults.fade && defaults.fade !== 'none' ) {
			lines.push( ...mask( data.fades[ defaults.fade ] ) );
		}
		out.push( '', rule( `.kubio-bgp-${ pattern.id }`, lines ) );
		for ( const [ part, css ] of Object.entries( pattern.parts || {} ) ) {
			out.push(
				rule( `.kubio-bgp-${ pattern.id }::${ part }`, [
					...PART,
					...decls( css ),
				] )
			);
		}
		for ( const [ variant, change ] of Object.entries(
			pattern.variants || {}
		) ) {
			const [ key, value ] = variant.split( /-(.+)/ );
			const param = pattern.params.find(
				( p ) => p.key === key && p.type === 'option'
			);
			if (
				! param ||
				! param.options.some( ( o ) => o.value === value )
			) {
				throw new Error(
					`${ pattern.id }: variant ${ variant } is no option of its`
				);
			}
			const sel = `.kubio-bgp-${ pattern.id }.kubio-bgp-${ variant }`;
			if ( change.css ) {
				out.push( rule( sel, decls( change.css ) ) );
			}
			for ( const [ part, css ] of Object.entries(
				change.parts || {}
			) ) {
				out.push( rule( `${ sel }::${ part }`, decls( css ) ) );
			}
		}
		if ( defaults.motion && defaults.motion !== 'none' ) {
			motions.unshift(
				rule(
					`.kubio-bgp-${ pattern.id }`,
					moving( data.motions[ defaults.motion ] ),
					'\t'
				)
			);
		}
		for ( const param of pattern.params ) {
			if ( sharedKeys.has( param.key ) ) {
				throw new Error(
					`${ pattern.id }: ${ param.key } is a shared parameter`
				);
			}
			if ( param.type !== 'option' && ! ( param.key in defaults ) ) {
				throw new Error(
					`${ pattern.id }: ${ param.key } has no default`
				);
			}
		}
		const used = [
			...JSON.stringify( [
				pattern.css,
				pattern.parts,
				pattern.variants,
			] ).matchAll( /\{([a-z0-9-]+)\}/g ),
		].map( ( m ) => m[ 1 ] );
		for ( const key of used ) {
			if ( ! ( key in defaults ) ) {
				throw new Error( `${ pattern.id }: {${ key }} has no default` );
			}
		}
	}
	// a preset is a pattern with its values: only what that pattern (or every pattern) takes, an option one of its own
	for ( const preset of data.presets || [] ) {
		const pattern = data.patterns.find( ( p ) => p.id === preset.pattern );
		if ( ! pattern ) {
			throw new Error(
				`preset ${ preset.id }: no pattern ${ preset.pattern }`
			);
		}
		const params = [ ...pattern.params, ...data.shared ];
		for ( const key of Object.keys( preset.vars || {} ) ) {
			if (
				! params.some( ( p ) => p.key === key && p.type !== 'option' )
			) {
				throw new Error(
					`preset ${ preset.id }: ${ preset.pattern } has no ${ key }`
				);
			}
		}
		for ( const [ key, value ] of Object.entries( preset.options || {} ) ) {
			const param = params.find(
				( p ) => p.key === key && p.type === 'option'
			);
			if (
				! param ||
				! param.options.some( ( o ) => o.value === value )
			) {
				throw new Error(
					`preset ${ preset.id }: ${ key } ${ value } is no option of ${ preset.pattern }`
				);
			}
		}
	}
	// the motions only for visitors who don't ask for less; a pattern's own default first, so a chosen one wins
	out.push(
		'',
		`@media (prefers-reduced-motion: no-preference) {\n${ motions.join(
			'\n'
		) }\n}`
	);
	return out.join( '\n' ) + '\n';
}

const data = JSON.parse( fs.readFileSync( SOURCE, 'utf8' ) );
const outputs = [
	[ TARGET, render( data ) ],
	[ TARGET_JS, renderJs( data ) ],
];
if ( process.argv.includes( '--check' ) ) {
	const stale = outputs.filter( ( [ target, content ] ) => {
		const current = fs.existsSync( target )
			? fs.readFileSync( target, 'utf8' ).replace( /\r\n/g, '\n' )
			: '';
		return current !== content;
	} );
	stale.forEach( ( [ target ] ) =>
		console.error(
			`${ path.relative(
				ROOT,
				target
			) } is stale: run node bin/gen-bg-patterns.js`
		)
	);
	if ( stale.length ) {
		process.exit( 1 );
	}
	console.log( 'bg patterns: fresh' );
} else {
	outputs.forEach( ( [ target, content ] ) => {
		fs.writeFileSync( target, content );
		console.log( `wrote ${ path.relative( ROOT, target ) }` );
	} );
}

module.exports = { render, renderJs };
