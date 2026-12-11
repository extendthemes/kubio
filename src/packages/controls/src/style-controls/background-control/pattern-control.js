import { bgPatternById, bgPatterns } from '@kubio/style-manager';
import { BaseControl, TabPanel } from '@wordpress/components';
import { useMemo, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { cloneDeep, get, noop, set } from 'lodash';
import {
	ColorIndicatorPopover,
	GutentagSelectControl,
	FoldSection,
	PopoverOptionsButton,
	SelectWithIconControl,
	SortableAccordion,
	ToggleControl,
	ToggleGroup,
} from '../../components';
import GutentagRangeControl from '../../components/range-control/range-control';

// The names of the patterns, presets and parameters come translated from bg-patterns/patterns.js ( written from
// patterns.json by bin/gen-bg-patterns.js ).

// the patterns by group ( the ready-made gradients, the presets, are the background's Gradient type's composed ones )
const GROUPS = [
	// Adrian's "light" group: glows, meshes, auroras, blobs
	// translators: soft round spots of colour ( light glows, blobs ) in the decorative background patterns; not stains or places
	{ value: 'light', label: __( 'Spots', 'kubio' ) },
	{ value: 'pattern', label: __( 'Pattern', 'kubio' ) },
	// translators: a group of background patterns that fill the whole area with a repeating pattern or colour; "Fill" as the filling of an area, not the verb
	{ value: 'fill', label: __( 'Fill', 'kubio' ) },
];

// the groups as tabs ( TabPanel )
const GROUP_TABS = GROUPS.map( ( { value, label } ) => ( {
	name: value,
	title: label,
} ) );

// a pattern's defaults with the shared ones under them ( patterns.json )
const defaultsOf = ( pattern ) => ( {
	...Object.fromEntries(
		bgPatterns.shared.map( ( param ) => [ param.key, param.default ] )
	),
	...( pattern?.defaults || {} ),
} );

// a value as the range shows it: its number, the unit kept by the param
const toNumber = ( value ) => {
	const number = parseFloat( value );
	return isNaN( number ) ? undefined : number;
};

// a css map with the values read in, as a React style ( a mask-* property with its -webkit- twin )
const styleOf = ( css = {}, values ) => {
	const style = {};
	Object.entries( css ).forEach( ( [ prop, value ] ) => {
		// a custom property keeps its name; any other is camelCased for React
		const name = prop.startsWith( '--' )
			? prop
			: prop.replace( /-([a-z])/g, ( m, c ) => c.toUpperCase() );
		// a blur is for a band, not a small tile
		if ( name === 'filter' ) {
			return;
		}
		const v = value.replace(
			/\{([a-z0-9-]+)\}/g,
			( _, key ) => values[ key ] ?? ''
		);
		style[ name ] = v;
		if ( /^mask/.test( prop ) ) {
			style[ 'Webkit' + name[ 0 ].toUpperCase() + name.slice( 1 ) ] = v;
		}
	} );
	return style;
};

// a tile's values: the pattern's defaults, a preset's values over them, the tile's own sizes ( `preview` )
const swatchValues = ( pattern, preset ) => ( {
	...defaultsOf( pattern ),
	...( preset?.vars || {} ),
	...( preset?.options || {} ),
	...( pattern.preview || {} ),
} );

// a css map and what the chosen options change in it ( `variants`, "<option>-<value>" )
const withVariants = ( pattern, values, pick ) =>
	Object.entries( pattern.variants || {} ).reduce(
		( css, [ variant, change ] ) => {
			const [ key, value ] = variant.split( /-(.+)/ );
			return values[ key ] === value
				? { ...css, ...pick( change ) }
				: css;
		},
		pick( pattern )
	);

// the pattern's look in a tile ( a preset's when given ): its css with the values read in, the fade it takes
const previewStyle = ( pattern, preset ) => {
	const values = swatchValues( pattern, preset );
	const style = styleOf(
		withVariants( pattern, values, ( x ) => x.css || {} ),
		values
	);
	if ( values.fade && values.fade !== 'none' ) {
		style.WebkitMaskImage = style.maskImage =
			bgPatterns.fades[ values.fade ];
	}
	// a faint pattern at its own opacity is lost in a tile: shown at 60% at least
	style.opacity =
		pattern.group === 'pattern'
			? `${ Math.max( parseFloat( values.opacity ), 60 ) }%`
			: values.opacity;
	return style;
};

// what a pattern draws in its ::before / ::after, as spans in its tile
const previewParts = ( pattern, preset ) => {
	const values = swatchValues( pattern, preset );
	return Object.keys( pattern.parts || {} ).map( ( part ) => ( {
		part,
		style: {
			position: 'absolute',
			inset: 0,
			...styleOf(
				withVariants(
					pattern,
					values,
					( x ) => x.parts?.[ part ] || {}
				),
				values
			),
		},
	} ) );
};

const swatch = ( pattern, preset ) => (
	<span className="kubio-bg-pattern-swatch">
		<span
			className="kubio-bg-pattern-swatch__look"
			style={ previewStyle( pattern, preset ) }
		>
			{ previewParts( pattern, preset ).map( ( { part, style } ) => (
				<span key={ part } style={ style } />
			) ) }
		</span>
	</span>
);

// a pattern layer's icon ( the Layers list ): the picker's tile ( its look, preview sizes, at least 60% ) in the layer's
// own colors only; its sizes, angle and centers stay the tile's, so the row always reads as that pattern ( the user,
// 2026-12-03 )
const patternSwatch = ( value = {} ) => {
	const pattern = bgPatternById( value.name );
	if ( ! pattern ) {
		return null;
	}
	const colors = Object.fromEntries(
		( pattern.params || [] )
			.filter(
				( param ) =>
					param.type === 'color' &&
					value.vars?.[ param.key ] !== undefined
			)
			.map( ( param ) => [ param.key, value.vars[ param.key ] ] )
	);
	return swatch( pattern, { vars: colors } );
};

// a tile's value: a preset or a pattern by itself
const DEFAULT_PATTERN = 'grid';

const tileValue = ( kind, id ) => `${ kind }:${ id }`;

// a group's tiles: its patterns, then the presets made of them ( a pattern with its values )
const tilesOf = ( group ) => [
	...bgPatterns.patterns
		.filter( ( pattern ) => pattern.group === group )
		.map( ( pattern ) => ( {
			value: tileValue( 'pattern', pattern.id ),
			label: pattern.label,
			icon: swatch( pattern ),
		} ) ),
	...( bgPatterns.presets || [] )
		.filter( ( preset ) => preset.group === group )
		.map( ( preset ) => ( {
			value: tileValue( 'preset', preset.id ),
			label: preset.label,
			icon: swatch( bgPatternById( preset.pattern ), preset ),
		} ) ),
];

/**
 * What picking a tile writes: a pattern by itself ( its name, no preset ), or a preset — its pattern with every one of
 * that pattern's values written ( the pattern's defaults under the preset's ), so nothing a pattern picked before left
 * behind changes how it looks. `preset` is kept for the tile to show; the site reads only name, vars, options.
 *
 * @param {string} value the tile picked ( tileValue )
 * @return {Object} the background's `pattern`
 */
const pickedValue = ( value ) => {
	const [ kind, id ] = value.split( ':' );
	if ( kind === 'pattern' ) {
		return { enabled: true, name: id, preset: '' };
	}
	const preset = ( bgPatterns.presets || [] ).find( ( p ) => p.id === id );
	const pattern = bgPatternById( preset.pattern );
	const all = { ...defaultsOf( pattern ), ...preset.vars, ...preset.options };
	const vars = {};
	const options = {};
	[ ...pattern.params, ...bgPatterns.shared ].forEach( ( param ) => {
		if ( all[ param.key ] !== undefined ) {
			( param.type === 'option' ? options : vars )[ param.key ] =
				all[ param.key ];
		}
	} );
	return {
		enabled: true,
		name: pattern.id,
		preset: preset.id,
		vars,
		options,
	};
};

// the options that are on / off: a switch with a clearer name than patterns.json's ( `on` is the value it writes when
// on, the other option's when off )
const SWITCHES = {
	ease: {
		label: __( 'Smooth blend', 'kubio' ),
		help: __( 'Softer passes from one color to the next.', 'kubio' ),
		on: 'on',
	},
	hue: {
		label: __( 'Through the rainbow', 'kubio' ),
		help: __( 'Adds the colors in between, like a rainbow.', 'kubio' ),
		on: 'longer',
	},
	motion: {
		label: __( 'Animate', 'kubio' ),
		// translators: help text of the Animate option: the pattern moves on the site, but stays still ( motionless, not "yet" ) in the editor and for visitors who asked for less motion
		help: __(
			'Moves on the site ( still in the editor and for visitors asking for less motion ).',
			'kubio'
		),
	},
	layers: { label: __( 'Second wave', 'kubio' ), on: 'two' },
};

// one parameter's control: a color, a range in its unit, a switch or a choice of options
const PatternParam = ( { param, current, fallback, onChange, onReset } ) => {
	const label = param.label;
	const toggle = param.type === 'option' && SWITCHES[ param.key ];
	if ( toggle ) {
		// on: the given value, or the one that isn't `none` ( a motion: drift, spin )
		const on =
			toggle.on ||
			param.options.find( ( option ) => option.value !== 'none' )?.value;
		const off = param.options.find(
			( option ) => option.value !== on
		)?.value;
		return (
			// Kubio's switch: the label on the left, the switch on the right
			<ToggleControl
				label={ toggle.label }
				help={ toggle.help }
				value={ ( current ?? fallback ) === on }
				onChange={ ( checked ) => onChange( checked ? on : off ) }
			/>
		);
	}
	if ( param.type === 'color' ) {
		return (
			<ColorIndicatorPopover
				label={ label }
				color={ current ?? fallback }
				showReset={ true }
				alpha={ true }
				onChange={ onChange }
				onReset={ onReset }
			/>
		);
	}
	if ( param.type === 'option' ) {
		const options = param.options.map( ( option ) => ( {
			value: option.value,
			label: option.label,
		} ) );
		return options.length <= 3 ? (
			<BaseControl>
				<BaseControl.VisualLabel>{ label }</BaseControl.VisualLabel>
				<ToggleGroup
					value={ current ?? fallback }
					options={ options }
					onChange={ onChange }
				/>
			</BaseControl>
		) : (
			<GutentagSelectControl
				label={ label }
				value={ current ?? fallback }
				options={ options }
				onChange={ onChange }
				onReset={ onReset }
			/>
		);
	}
	return (
		<GutentagRangeControl
			label={ label }
			value={ toNumber( current ?? fallback ) }
			resetValue={ toNumber( fallback ) }
			min={ param.min }
			max={ param.max }
			step={ param.step ?? 1 }
			onChange={ ( number ) =>
				onChange( `${ number }${ param.unit || '' }` )
			}
			onReset={ onReset }
		/>
	);
};

// the settings' tabs: the pattern's numbered items ( a sortable list ), its other colors, its layout, its effects
const TABS = [
	{ value: 'items' },
	{ value: 'colors', label: __( 'Colors', 'kubio' ) },
	{ value: 'layout', label: __( 'Layout', 'kubio' ) },
	{ value: 'effects', label: __( 'Effects', 'kubio' ) },
];
// a pattern's parameters that are effects ( with the shared opacity and fade ), not where or how big
const EFFECT_KEYS = [ 'blur', 'motion', 'strength' ];
const tabOf = ( param ) => {
	if ( param.type === 'color' ) {
		return 'colors';
	}
	return EFFECT_KEYS.includes( param.key ) ? 'effects' : 'layout';
};
// a numbered parameter ( a linear's c2 / at2, mesh's x1 / y1, blobs' r2, rings' gap1 ): its number, 1 and up ( mesh's
// c0, the color under the spots, is not one of them )
const numberOf = ( param ) => {
	const n = param.key.match( /^[a-z]+([1-9])$/ )?.[ 1 ];
	return n ? Number( n ) : undefined;
};
const baseOf = ( key ) => key.replace( /\d$/, '' );
// a stop's place stays with its slot when the list is sorted: the colors move along the gradient
const STAYS = [ 'at' ];

// what a numbered item is called ( the list's tab and rows ): Colors when each one has a color ( stops, spots, blobs,
// a wash's or an aurora's colors ), Centers for the rings' ( one color for all )
const itemNames = ( pattern, numbers ) => {
	const everyOneColored = numbers.every( ( n ) =>
		pattern.params.some(
			( param ) => param.type === 'color' && numberOf( param ) === n
		)
	);
	if ( everyOneColored ) {
		return { tab: __( 'Colors', 'kubio' ), item: __( 'Color', 'kubio' ) };
	}
	// translators: tab title: the centre points of the gradient shapes, where each colour is centred, not alignment
	return { tab: __( 'Centers', 'kubio' ), item: __( 'Center', 'kubio' ) };
};

// a parameter's label inside its row, the row already saying which one: no "First" / "Spot 1"
const ORDINAL = /^(first|second|third|fourth)\s+|^(spot|blob)\s+\d\s+/i;
const itemLabel = ( param ) => {
	if ( param.type === 'color' ) {
		return __( 'Color', 'kubio' );
	}
	if ( baseOf( param.key ) === 'at' ) {
		return __( 'Position', 'kubio' );
	}
	const label = param.label.replace( ORDINAL, '' );
	return label.charAt( 0 ).toUpperCase() + label.slice( 1 );
};

// a folded Advanced section's summary: its first number and what it is ( "Spread 48" )
const advancedSummary = ( params, valueOf ) => {
	const first = params.find(
		( param ) => param.type !== 'option' && param.type !== 'color'
	);
	if ( ! first ) {
		return null;
	}
	const value = parseFloat( valueOf( first ) );
	return Number.isNaN( value ) ? first.label : `${ first.label } ${ value }`;
};

/**
 * A pattern's settings ( patterns.json ): its numbered colors as a sortable list ( each with its own settings, none
 * deleted ), its other colors, Layout and Effects ( blur, motion, strength, the opacity and the fade every pattern
 * takes ), in tabs. The Background pattern's cog and a composed gradient ( the background's Gradient type ) show it.
 * A parameter left alone keeps the pattern's default.
 *
 * @param {Object}   props
 * @param {Object}   props.value     { name, vars, options } ( a background's `pattern` shape )
 * @param {Function} props.onChange  ( path, value ), the path inside the value ( "vars.c1" )
 * @param {Function} props.onReset   ( path, alsoPaths ), alsoPaths: the items that repeat it ( reset with it )
 * @param {Function} props.onReplace ( value ), the whole value ( a sorted list )
 * @param {Array}    props.leaveOut  parameters not offered ( a composed gradient: no blur, motion, opacity, fade )
 * @param {boolean}  props.stacked   every part one under the other, no tabs ( a composed gradient's few settings )
 * @param {boolean}  props.inline    stacked, the places, sizes and switches shown too ( not behind the Advanced cog )
 */
const PatternSettings = ( {
	value = {},
	onChange = noop,
	onReset = noop,
	onReplace = noop,
	leaveOut = [],
	stacked = false,
	inline = false,
} ) => {
	const name = value.name || bgPatterns.patterns[ 0 ].id;
	const definition = bgPatternById( name ) || bgPatterns.patterns[ 0 ];
	const defaults = useMemo( () => defaultsOf( definition ), [ definition ] );
	const [ tab, setTab ] = useState( 'items' );
	// stacked: one open at a time across the items and Advanced ( a new key folds the items' list, Advanced folds when an
	// item opens )
	const [ advancedOpen, setAdvancedOpen ] = useState( false );
	const [ itemsKey, setItemsKey ] = useState( 0 );
	// mesh's color under the spots is never offered ( the block's background color is that place )
	const offered = ( param ) =>
		param.key !== 'c0' && ! leaveOut.includes( param.key );

	const bucketOf = ( param ) =>
		param.type === 'option' ? 'options' : 'vars';

	// a parameter's control; `label` in place of patterns.json's ( a row's parameters )
	const control = ( param, label ) => {
		const path = `${ bucketOf( param ) }.${ param.key }`;
		return (
			<PatternParam
				key={ `${ definition.id }-${ param.key }` }
				param={
					typeof label === 'string' ? { ...param, label } : param
				}
				current={ get( value, path ) }
				fallback={ defaults[ param.key ] ?? param.default }
				onChange={ ( next ) => change( param, path, next ) }
				onReset={ () => onReset( path, followerPaths( param ) ) }
			/>
		);
	};

	const valueOf = ( param ) =>
		get( value, `${ bucketOf( param ) }.${ param.key }` ) ??
		defaults[ param.key ] ??
		param.default;

	// the numbered parameters as items ( when there are two or more ), the rest by tab ( the shared opacity and fade
	// with its effects ); a tab with none is left out
	const params = definition.params.filter( offered );
	const numbers = [
		...new Set( params.map( numberOf ).filter( Boolean ) ),
	].sort();
	// an item that repeats the one before it exactly ( its color and its place: the two-color linear presets carry a third
	// stop, the second one again at 100% ) draws nothing of its own: not listed, it follows the one before it
	const sameAsBefore = ( n, index ) =>
		index > 0 &&
		params
			.filter( ( param ) => numberOf( param ) === n )
			.every( ( param ) => {
				const before = definition.params.find(
					( other ) =>
						other.key ===
						`${ baseOf( param.key ) }${ numbers[ index - 1 ] }`
				);
				return before && valueOf( param ) === valueOf( before );
			} );
	const leadOf = {};
	numbers.forEach( ( n, index ) => {
		if ( sameAsBefore( n, index ) ) {
			const before = numbers[ index - 1 ];
			leadOf[ n ] = leadOf[ before ] ?? before;
		}
	} );
	const listed = numbers.filter( ( n ) => leadOf[ n ] === undefined );
	// a parameter's twins in the items that repeat its item
	const followerPaths = ( param ) => {
		const n = numberOf( param );
		return n
			? numbers
					.filter( ( other ) => leadOf[ other ] === n )
					.map(
						( other ) =>
							`${ bucketOf( param ) }.${ baseOf(
								param.key
							) }${ other }`
					)
			: [];
	};
	// a change reaches the items that repeat it, in one change: they stay its copies, the gradient the same
	const change = ( param, path, next ) => {
		const also = followerPaths( param );
		if ( ! also.length ) {
			onChange( path, next );
			return;
		}
		const nextValue = set( cloneDeep( value ), path, next );
		also.forEach( ( other ) => set( nextValue, other, next ) );
		onReplace( nextValue );
	};

	const asItems = listed.length > 1;
	const byTab = { items: [], colors: [], layout: [], effects: [] };
	params
		.filter( ( param ) => leadOf[ numberOf( param ) ] === undefined )
		.forEach( ( param ) =>
			byTab[
				asItems && numberOf( param ) ? 'items' : tabOf( param )
			].push( param )
		);
	byTab.effects.push( ...bgPatterns.shared.filter( offered ) );
	// the effects by kind, the sliders together ( blur, strength, opacity ), then the switches, then the selects ( fade )
	const kindOf = ( param ) => {
		if ( param.type !== 'option' ) {
			return 0;
		}
		return SWITCHES[ param.key ] ? 1 : 2;
	};
	byTab.effects.sort( ( a, b ) => kindOf( a ) - kindOf( b ) );
	const names = itemNames( definition, listed );
	// a list of colors takes the pattern's other colors above it ( mesh's color under the spots ): no second Colors tab
	const colorsAboveList = asItems && names.tab === __( 'Colors', 'kubio' );
	const aboveList = colorsAboveList ? byTab.colors : [];
	if ( colorsAboveList ) {
		byTab.colors = [];
	}
	const tabs = TABS.filter(
		( t ) => byTab[ t.value ].length || ( t.value === 'items' && asItems )
	).map( ( t ) => ( t.value === 'items' ? { ...t, label: names.tab } : t ) );
	const tabShown = tabs.some( ( t ) => t.value === tab )
		? tab
		: tabs[ 0 ]?.value;
	// stacked: every part shows
	const shows = ( part ) => stacked || tabShown === part;
	// stacked: what isn't a color ( places, sizes, switches ) behind the Advanced cog
	const advanced = [ ...byTab.layout, ...byTab.effects ];

	const items = listed.map( ( n ) => {
		const color = byTab.items.find(
			( param ) => numberOf( param ) === n && param.type === 'color'
		);
		return {
			id: String( n ),
			number: n,
			color: color ? valueOf( color ) : null,
			icon: false,
		};
	} );

	// a dragged item takes its values to its new place ( a stop's place stays with the slot ), in one change
	const onSortEnd = ( { oldIndex, newIndex } ) => {
		if ( oldIndex === newIndex ) {
			return;
		}
		const order = [ ...listed ];
		order.splice( newIndex, 0, order.splice( oldIndex, 1 )[ 0 ] );
		const vars = { ...( value.vars || {} ) };
		const options = { ...( value.options || {} ) };
		byTab.items
			.filter( ( param ) => ! STAYS.includes( baseOf( param.key ) ) )
			.forEach( ( param ) => {
				const slot = listed.indexOf( numberOf( param ) );
				const from = definition.params.find(
					( other ) =>
						other.key ===
						`${ baseOf( param.key ) }${ order[ slot ] }`
				);
				if ( from ) {
					( param.type === 'option' ? options : vars )[ param.key ] =
						valueOf( from );
				}
			} );
		// the items that repeat one take its new values ( a stop's place stays with its slot )
		params
			.filter(
				( param ) =>
					leadOf[ numberOf( param ) ] !== undefined &&
					! STAYS.includes( baseOf( param.key ) )
			)
			.forEach( ( param ) => {
				const bucket = param.type === 'option' ? options : vars;
				const lead = `${ baseOf( param.key ) }${
					leadOf[ numberOf( param ) ]
				}`;
				bucket[ param.key ] =
					bucket[ lead ] ??
					valueOf(
						definition.params.find( ( o ) => o.key === lead )
					);
			} );
		onReplace( { ...value, vars, options } );
	};

	return (
		<div className="kubio-bg-pattern-settings">
			{ ! stacked && tabs.length > 1 && (
				<ToggleGroup
					className="kubio-bg-pattern-settings__tabs"
					value={ tabShown }
					options={ tabs }
					onChange={ setTab }
				/>
			) }
			{ shows( 'items' ) &&
				aboveList.map( ( param ) => control( param ) ) }
			{ /* stacked: no tabs, so the list says what it holds ( Colors ), as a control's label */ }
			{ stacked && asItems && (
				<BaseControl.VisualLabel className="kubio-bg-pattern-items__label">
					{ names.tab }
				</BaseControl.VisualLabel>
			) }
			{ shows( 'items' ) && asItems && (
				<SortableAccordion
					key={ itemsKey }
					items={ items }
					allowDelete={ false }
					allowDuplicate={ false }
					onSelect={ () => setAdvancedOpen( false ) }
					tooltip={ false }
					onSortEnd={ onSortEnd }
					headingRenderer={ ( item ) => (
						<span className="kubio-bg-pattern-items__name">
							{ item.color && (
								<span
									className="kubio-bg-pattern-items__swatch"
									style={ { background: item.color } }
								/>
							) }
							{ `${ names.item } ${ item.number }` }
						</span>
					) }
					contentRendered={ ( item ) =>
						byTab.items
							.filter(
								( param ) => numberOf( param ) === item.number
							)
							.map( ( param ) =>
								control( param, itemLabel( param ) )
							)
					}
				/>
			) }
			{ shows( 'colors' ) &&
				byTab.colors.map( ( param ) => control( param ) ) }
			{ ! stacked &&
				shows( 'layout' ) &&
				byTab.layout.map( ( param ) => control( param ) ) }
			{ ! stacked &&
				shows( 'effects' ) &&
				byTab.effects.map( ( param ) => control( param ) ) }
			{ /* stacked ( a composed gradient, a pattern layer ): the colors, then the rest folded in place as Advanced
			( no popup: a level less ) */ }
			{ /* one setting left ( a conic's start angle ): shown, no fold for it alone */ }
			{ stacked &&
				( inline || advanced.length === 1 ) &&
				advanced.map( ( param ) => control( param ) ) }
			{ stacked && ! inline && advanced.length > 1 && (
				<FoldSection
					name="advanced"
					title={ __( 'Advanced', 'kubio' ) }
					summary={ advancedSummary( advanced, valueOf ) }
					opened={ advancedOpen }
					onToggle={ ( next ) => {
						setAdvancedOpen( next );
						if ( next ) {
							setItemsKey( ( key ) => key + 1 );
						}
					} }
				>
					{ advanced.map( ( param ) => control( param ) ) }
				</FoldSection>
			) }
		</div>
	);
};

/**
 * Background → "Background pattern" ( Adrian's, in the soft look of the effects ): a pattern drawn over the background,
 * under the overlay ( a layer whose class draws it, kept as the background's `pattern`: { enabled, name, vars,
 * options } ). The switch turns it on, the tiles pick the look ( a group at a time ), the cog holds its settings
 * ( PatternSettings ).
 *
 * @param {Object}   props
 * @param {Object}   props.localValue  the background
 * @param {Function} props.updateValue ( path, value )
 * @param {Function} props.onReset     ( path )
 */
const PatternControl = ( {
	localValue,
	updateValue = noop,
	onReset = noop,
} ) => {
	const pattern = get( localValue, 'pattern', {} );
	// the switch turned on the first time: the grid ( graph paper, obvious and discreet, the user, 2026-12-03 ); a
	// pattern without a name draws nothing, so no saved page changes
	const name = pattern.name || DEFAULT_PATTERN;
	const definition =
		bgPatternById( name ) ||
		bgPatternById( DEFAULT_PATTERN ) ||
		bgPatterns.patterns[ 0 ];

	// the tiles' group shown: the picked look's, until another is opened
	const pickedGroup = definition.group;
	const [ group, setGroup ] = useState( pickedGroup );
	// another group shown: its first tile picked ( unless the picked look is in it ), so the cog's settings are the
	// shown tiles' pattern
	const onGroupChange = ( nextGroup ) => {
		setGroup( nextGroup );
		if ( nextGroup === pickedGroup ) {
			return;
		}
		const first = tilesOf( nextGroup )[ 0 ];
		if ( first ) {
			updateValue( 'pattern', pickedValue( first.value ) );
		}
	};

	return (
		<div className="kubio-bg-pattern">
			<PopoverOptionsButton
				popoverClass="kubio-background-popup"
				label={ __( 'Background pattern', 'kubio' ) }
				toggable={ true }
				enabled={ !! pattern.enabled }
				// one change ( the name with it the first time ): two in a row would merge into a stale value
				onToggleChange={ ( enabled ) =>
					updateValue( 'pattern', { enabled, name } )
				}
				popupContent={
					<div className="kubio-bg-pattern__popup kubio-background-popup__body">
						{ /* the groups as the toolbar popovers' tabs ( Spots, Pattern, Fill ), their tiles under them, then
						the picked look's settings */ }
						<div className="kubio-bg-pattern__groups">
							<TabPanel
								className="kubio-streched-tabs"
								tabs={ GROUP_TABS }
								initialTabName={ group }
								onSelect={ onGroupChange }
							>
								{ ( tab ) => (
									<SelectWithIconControl
										value={
											pattern.preset
												? tileValue(
														'preset',
														pattern.preset
												  )
												: tileValue( 'pattern', name )
										}
										columns={ 4 }
										variant="previews"
										options={ tilesOf( tab.name ) }
										onChange={ ( next ) =>
											updateValue(
												'pattern',
												pickedValue( next )
											)
										}
									/>
								) }
							</TabPanel>
						</div>
						<PatternSettings
							value={ pattern }
							onChange={ ( path, next ) =>
								updateValue( `pattern.${ path }`, next )
							}
							onReset={ ( path ) =>
								onReset( `pattern.${ path }` )
							}
							onReplace={ ( next ) =>
								updateValue( 'pattern', next )
							}
						/>
					</div>
				}
				popoverWidth={ 300 }
			/>
		</div>
	);
};

export {
	PatternControl,
	PatternSettings,
	GROUPS as PATTERN_GROUPS,
	tilesOf,
	tileValue,
	patternSwatch,
	pickedValue,
};
