import { PRESETS } from './presets-list';

const getInnerClasses = ( isActive ) => {
	let classes = [ 'box-shadow-preset__item' ];
	if ( isActive ) {
		classes = 'box-shadow-preset__item active';
	}
	return classes;
};

// The palette's colours (`rgba(var(--kubio-color-6),0.05)`, a preset as the sections write it) are defined in the
// editor's canvas, not in the panels: the tile reads them there, black where it can't
const paletteVar = ( name ) => {
	try {
		const canvas = document.querySelector(
			'iframe[name="editor-canvas"]'
		)?.contentDocument;
		const doc = canvas || document;
		const value = doc.defaultView
			.getComputedStyle( doc.documentElement )
			.getPropertyValue( name )
			.trim();
		return value || '0,0,0';
	} catch ( e ) {
		return '0,0,0';
	}
};
const tileColor = ( color = '' ) =>
	String( color ).replace( /var\((--kubio-color-\d+)\)/g, ( all, name ) =>
		paletteVar( name )
	);

const layerCss = ( { x, y, blur, spread, color, inset } ) =>
	`${
		inset ? 'inset ' : ''
	}${ x }px ${ y }px ${ blur }px ${ spread }px ${ tileColor( color ) }`;

const getInnerPresetStyle = ( layers ) => ( {
	boxShadow: layers.map( layerCss ).join( ', ' ),
} );

// a layer's shape (and its colour where `withColor`), its numbers as words: the sections write numbers, the presets words
const SHAPE = [ 'x', 'y', 'blur', 'spread' ];
const shapeOf = ( layer = {}, withColor ) => [
	...SHAPE.map( ( k ) => String( layer[ k ] ?? '' ) ),
	layer.inset ? 'inset' : '',
	...( withColor
		? [ String( layer.color ?? '' ).replace( /\s+/g, '' ) ]
		: [] ),
];
const sameLayers = ( a = [], b = [], withColor ) =>
	a.length === b.length &&
	a.every(
		( l, i ) =>
			shapeOf( l, withColor ).join( '|' ) ===
			shapeOf( b[ i ], withColor ).join( '|' )
	);

/**
 * A preset is the whole shadow: picking one replaces every layer (the owner, 12 November 2026: "la box shadow
 * preseturile nu inlocuiesc tot arayul, modifica doar 1 item din el"), in its own colours — a preset used to keep the
 * edited layer's colour, which on a Cobalt card (4% of the words' colour) drew a preset of one layer all but unseen.
 * Its tile is picked when the shadow is that preset: its shape for one layer (a shadow made with a preset before kept
 * its own colour), its layers and colours for several.
 */
const BoxShadowPresetsControl = ( props ) => {
	const { value, onChange } = props;
	const layers = Array.isArray( value?.layers ) ? value.layers : [];
	const pick = ( preset ) =>
		onChange( {
			...value,
			layers: preset.map( ( l ) => ( { ...l } ) ),
		} );
	return (
		<div className="box-shadow-preset__container">
			<div className={ 'box-shadow-preset__scroll-area' }>
				{ PRESETS.map( ( preset, index ) => {
					const single = preset.length === 1;
					const isActive = sameLayers( layers, preset, ! single );
					return (
						<div
							className={ getInnerClasses( isActive ) }
							key={ index }
							onClick={ () => pick( preset ) }
							onKeyDown={ ( event ) => {
								if (
									event.key === 'Enter' ||
									event.key === ' '
								) {
									event.preventDefault();
									pick( preset );
								}
							} }
							role="button"
							tabIndex={ 0 }
							aria-pressed={ isActive }
						>
							<div
								style={ getInnerPresetStyle( preset ) }
								className={ 'box-shadow-preset__item__inner' }
							/>
						</div>
					);
				} ) }
			</div>
		</div>
	);
};

export { BoxShadowPresetsControl };
