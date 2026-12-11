import { AddItemIcon, CogIcon } from '@kubio/icons';
import {
	BackgroundParserUtils,
	bgGradientPresets,
	bgPatternById,
	bgPatternCss,
	bgPatternGradient,
} from '@kubio/style-manager';
import {
	BaseControl,
	Button,
	Dropdown,
	MenuGroup,
	MenuItem,
} from '@wordpress/components';
import { useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import { cloneDeep, find, isObject, isString, set } from 'lodash';
import {
	FoldGroup,
	FoldSection,
	InlineLabeledControl,
	SelectWithIconControl,
	SortableAccordion,
} from '../../components';
import ThrottledRangeControl from '../../components/range-control/throttled-range-control';
import { ControlNotice } from '../../notices';
import { ComposedGradientControl } from './composed-gradient-control';
import { PatternSettings, patternSwatch, tilesOf } from './pattern-control';
import {
	ImagePositionMap,
	imagePositionToShorthand,
	plainPosition,
	positionUnitOf,
} from './constants';
import {
	MediaThumbnail,
	RowPopover,
	ThumbnailPopover,
	ThumbnailStack,
} from './parts';
import { PositionAndSize } from './position-and-size';

// A layer without a position is drawn at its top left (Background::layerStyle / layerStyle start from x 0, y 0).
const LAYER_DEFAULT_POSITION = { x: 0, y: 0 };

// An image or gradient layer's Position, Attachment, Repeat and Size: the main image's fold ( PositionAndSize ), writing
// the layer's own fields. A gradient takes them like a picture ( BackgroundImage ), so it can be placed ( a glow in a
// corner ) or tiled ( stripes ). A reset removes the field, so the layer falls back to the renderer's default.
const LayerPositionAndSize = ( { layer, onReplace } ) => {
	const position = layer.position ?? LAYER_DEFAULT_POSITION;
	const focalPoint = isString( position )
		? ImagePositionMap[ position ] || LAYER_DEFAULT_POSITION
		: position;
	const isCustomPosition =
		isObject( position ) &&
		! find( ImagePositionMap, plainPosition( position ) );
	const positionShorthand = isCustomPosition
		? 'custom'
		: imagePositionToShorthand( position );
	// 'custom' stays picked in the select even while its values match a preset, as in the main image's
	const [ currentPosition, setCurrentPosition ] =
		useState( positionShorthand );

	const size = isObject( layer.size ) ? 'custom' : layer.size;
	const sizeCustom = layer.sizeCustom || {};

	const write = ( changes, drop = [] ) => {
		const next = { ...layer, ...changes };
		drop.forEach( ( key ) => delete next[ key ] );
		onReplace( next );
	};

	// a custom position's side with its unit; x and y only while both are % ( the layer is written whole )
	const onCustomPositionChange = ( side, { value, unit } ) =>
		write( {
			position: plainPosition( {
				x: focalPoint.x,
				y: focalPoint.y,
				xUnit: positionUnitOf( focalPoint, 'x' ),
				yUnit: positionUnitOf( focalPoint, 'y' ),
				[ side ]: value,
				[ `${ side }Unit` ]: unit || '%',
			} ),
		} );

	return (
		<PositionAndSize
			position={ {
				value: currentPosition,
				onChange: ( next ) => {
					if ( next !== 'custom' ) {
						write( { position: next } );
					}
					setCurrentPosition( next );
				},
				onReset: () => {
					setCurrentPosition(
						imagePositionToShorthand( LAYER_DEFAULT_POSITION )
					);
					write( {}, [ 'position' ] );
				},
				custom: {
					x: {
						value: focalPoint.x,
						unit: positionUnitOf( focalPoint, 'x' ),
					},
					y: {
						value: focalPoint.y,
						unit: positionUnitOf( focalPoint, 'y' ),
					},
				},
				onCustomChange: onCustomPositionChange,
				onCustomReset: ( side ) =>
					onCustomPositionChange( side, {
						value: LAYER_DEFAULT_POSITION[ side ],
						unit: '%',
					} ),
			} }
			attachment={ {
				value: layer.attachment,
				onChange: ( attachment ) => write( { attachment } ),
				onReset: () => write( {}, [ 'attachment' ] ),
			} }
			repeat={ {
				value: layer.repeat,
				onChange: ( repeat ) => write( { repeat } ),
				onReset: () => write( {}, [ 'repeat' ] ),
			} }
			size={ {
				value: size,
				// a preset size drops the custom one, as the main image's does
				onChange: ( next ) =>
					write(
						{ size: next },
						next === 'custom' ? [] : [ 'sizeCustom' ]
					),
				onReset: () => write( {}, [ 'size', 'sizeCustom' ] ),
				custom: { x: sizeCustom.x ?? 0, y: sizeCustom.y ?? 0 },
				onCustomChange: ( side, next ) =>
					write( {
						size: 'custom',
						sizeCustom: { ...sizeCustom, [ side ]: next },
					} ),
				onCustomReset: ( side ) => {
					const { [ side ]: removed, ...rest } = sizeCustom;
					write( { sizeCustom: rest } );
				},
			} }
		/>
	);
};

// The patterns a layer can be: Adrian's Pattern group that is plain CSS ( hex draws in parts, a mask over a color: it
// stays in the Studio overlay ). Kept as a gradient layer: the pattern's css as its gradient, its tile size and repeat,
// the pattern's props in `source.pattern` ( its settings edit them ), so the layers' renderers draw it as they are.
// Grain is Kubio's noise layer ( its strength and size ), one of the tiles.
const PATTERN_LAYERS = [ 'dots', 'grid', 'stripes', 'rays', 'rings' ];
const GRAIN = 'grain';
const isPatternLayer = ( layer ) =>
	layer?.source?.type === 'gradient' &&
	PATTERN_LAYERS.includes( layer?.source?.pattern?.name );

// a length of a pattern's css ( "24px" ) as a size field
const lengthOf = ( value ) => {
	const match = String( value || '' ).match( /^(-?[\d.]+)([a-z%]*)$/ );
	return match
		? { value: parseFloat( match[ 1 ] ), unit: match[ 2 ] || 'px' }
		: null;
};

// a pattern layer from the pattern's value; the layer's opacity kept, the pattern's own the first time
const patternLayer = ( value, layer = {} ) => {
	const css = bgPatternCss( value ) || {};
	const [ width, height ] = String( css[ 'background-size' ] || '' )
		.split( /\s+/ )
		.filter( Boolean );
	const sizeX = lengthOf( width );
	const sizeY = lengthOf( height || width );
	const opacity = parseFloat( css.opacity );
	return {
		...layer,
		source: {
			type: 'gradient',
			gradient: css[ 'background-image' ] || '',
			pattern: value,
		},
		size: sizeX ? 'custom' : 'cover',
		...( sizeX ? { sizeCustom: { x: sizeX, y: sizeY } } : {} ),
		repeat: 'repeat',
		position: { x: 0, y: 0 },
		opacity:
			layer.opacity ?? ( Number.isNaN( opacity ) ? 1 : opacity / 100 ),
	};
};

// the tiles of a pattern layer: the patterns above and grain, drawn as in the Studio overlay
const PATTERN_TILES = tilesOf( 'pattern' )
	.map( ( tile ) => ( { ...tile, value: tile.value.split( ':' )[ 1 ] } ) )
	.filter( ( tile ) => [ ...PATTERN_LAYERS, GRAIN ].includes( tile.value ) );

// a pattern layer's settings: what a background layer can't draw left out ( the fade is a mask, the opacity is the
// layer's own slider, no blur or motion )
const PATTERN_LEAVE_OUT = [ 'opacity', 'fade', 'blur', 'motion' ];

// a new gradient layer: the Depth composed gradient ( one hue from light to deep ) at half its opacity, the user,
// 2026-12-03; written as the composed gradient's picker writes it ( ComposedGradientControl ), so its tile shows picked
const DEPTH_GRADIENT = bgGradientPresets.find(
	( preset ) => preset.id === 'depth'
)?.value;

const NEW_LAYER = {
	gradient: {
		source: DEPTH_GRADIENT
			? {
					type: 'gradient',
					gradient: bgPatternGradient( DEPTH_GRADIENT ),
					pattern: DEPTH_GRADIENT,
			  }
			: {
					type: 'gradient',
					gradient:
						'linear-gradient(135deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0) 60%)',
			  },
		opacity: 0.5,
	},
	image: {
		source: { type: 'image', url: '' },
		size: 'cover',
		repeat: 'no-repeat',
		position: { x: 50, y: 50 },
	},
	// the grid ( graph paper ): obvious and discreet, the user, 2026-12-03
	pattern: patternLayer( { name: 'grid', vars: {}, options: {} } ),
	noise: { source: { type: 'noise', noise: { opacity: 0.12, size: 160 } } },
};

// the kinds the Add layer menu offers ( grain is one of the pattern tiles )
const MENU_KINDS = [ 'gradient', 'image', 'pattern' ];

const LABELS = {
	gradient: __( 'Gradient', 'kubio' ),
	image: __( 'Image', 'kubio' ),
	pattern: __( 'Pattern', 'kubio' ),
	noise: __( 'Grain', 'kubio' ),
};

// what each layer is for, in the Add layer menu
const DESCRIPTIONS = {
	gradient: __( 'A shine or a tint over the background', 'kubio' ),
	image: __( 'A picture, a shape or a texture', 'kubio' ),
	pattern: __( 'Dots, a grid, stripes, rays, rings or grain', 'kubio' ),
	noise: __( 'Film grain over everything', 'kubio' ),
};

// the Add layer menu: what each kind looks like ( a new layer is faint or empty, its own swatch would be blank )
const MENU_SWATCHES = {
	gradient: {
		backgroundImage:
			'linear-gradient(135deg, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0) 60%), linear-gradient(135deg, #5246f1, #ff7aa8)',
	},
	image: {
		backgroundImage:
			'radial-gradient(circle at 70% 30%, #fff3c4 0 12%, transparent 13%), linear-gradient(180deg, #8ec5ff, #ffd1a1)',
	},
	pattern: {
		backgroundImage:
			'radial-gradient(circle, #5246f1 2px, transparent 2.5px), linear-gradient(#f3f2ff, #f3f2ff)',
		backgroundSize: '9px 9px, auto',
	},
	noise: {
		backgroundImage:
			"url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%25' height='100%25' filter='url(%23n)' opacity='.55'/></svg>\")",
	},
};

// a repeating layer's swatch draws its tiles at this scale: a few of them show in the small swatch ( a quarter: the grid's
// 48px cell is 12px, as in the picker's icon, 4 across the Layers row; at a half one line showed, the user, 2026-12-03 )
const SWATCH_TILE_SCALE = 0.25;
const scaledLengths = ( size ) =>
	String( size || '' ).replace(
		/(-?[\d.]+)px/g,
		( match, length ) =>
			`${ Math.max( 2, parseFloat( length ) * SWATCH_TILE_SCALE ) }px`
	);

// the checkerboard under a swatch with no background under it: the layer's transparency shows
const CHECKERBOARD =
	'conic-gradient(#e6e6ec 25%, #fff 0 50%, #e6e6ec 0 75%, #fff 0) 0 0 / 10px 10px';

// a CSS list ( backgrounds, sizes ) split at its top level commas: a gradient's own commas stay inside it
const splitList = ( list ) => {
	const parts = [];
	let depth = 0;
	let start = 0;
	const text = String( list || '' );
	for ( let i = 0; i < text.length; i++ ) {
		if ( text[ i ] === '(' ) {
			depth++;
		} else if ( text[ i ] === ')' ) {
			depth--;
		} else if ( text[ i ] === ',' && depth === 0 ) {
			parts.push( text.slice( start, i ).trim() );
			start = i + 1;
		}
	}
	parts.push( text.slice( start ).trim() );
	return parts.filter( Boolean );
};

// a layer's swatch as background shorthands, one per image: a pattern drawn by two gradients ( the grid's lines across
// and down ) gives each its size ( a list shorter than the images repeats, as CSS does ); one shorthand for all of them
// sized only the last ( the grid showed its horizontal lines alone, the user, 2026-12-03 )
const swatchBackgrounds = ( own ) => {
	const images = splitList( own.image );
	const pick = ( list, i ) => {
		const items = splitList( list );
		return items.length ? items[ i % items.length ] : '';
	};
	return images.map(
		( image, i ) =>
			`${ image } ${ pick( own.position, i ) || '0 0' } / ${
				pick( own.size, i ) || 'auto'
			} ${ pick( own.repeat, i ) || 'repeat' }`
	);
};

// what a layer draws in its swatch: a pattern or grain repeats, its tiles scaled down so the repeat shows, at full
// opacity ( a faint pattern is faint on purpose, too faint for a swatch ); a picture or a gradient covers it
const layerSwatchParts = ( layer ) => {
	const type = typeOf( layer );
	if ( type === 'pattern' || type === 'noise' ) {
		const style =
			BackgroundParserUtils.layerStyle( { ...layer, opacity: 1 } ) || {};
		return {
			image: style.backgroundImage,
			size: scaledLengths( style.backgroundSize ),
			repeat: style.backgroundRepeat || 'repeat',
			position: '0 0',
		};
	}
	const style = BackgroundParserUtils.layerStyle( layer ) || {};
	return {
		image: style.backgroundImage,
		size: 'cover',
		repeat: 'no-repeat',
		position: 'center',
	};
};

/**
 * The swatch of a layer ( the list rows, the Layers stack ): the layer alone, over the block's background color ( a layer
 * is see through: a shine or a faint pattern alone over white looked blank ), over a checkerboard when the block has no
 * color. The block's background image is left out: the swatch is the layer's, not the section's ( the user, 2026-12-03 ).
 *
 * @param {Object} layer the layer
 * @param {Object} base  the block's background under it: { image ( a CSS image, not drawn ), color }
 */
const swatchStyle = ( layer, base = {} ) => {
	const own = layerSwatchParts( layer );
	const ownLayer = swatchBackgrounds( own ).join( ', ' );
	if ( ! base.color ) {
		return {
			background: [ ownLayer, CHECKERBOARD ]
				.filter( Boolean )
				.join( ', ' ),
		};
	}
	return {
		background: ownLayer || 'none',
		backgroundColor: base.color,
	};
};

// a layer's swatch for the Layers row's stack: the same as its row in the list ( a pattern: the picker's icon in the
// layer's colors; the rest: swatchStyle )
const layerSwatch = ( layer, base ) =>
	typeOf( layer ) === 'pattern'
		? {
				className: 'kubio-background-stack__swatch--pattern',
				content: (
					<span className="kubio-background-layers__swatch-tile">
						{ patternSwatch( layer.source?.pattern ) }
					</span>
				),
		  }
		: swatchStyle( layer, base );

// the Add layer menu ( the last level ): a layer of each kind, what it is for; its button is the caller's
const AddLayerMenu = ( { onAdd, renderToggle } ) => {
	return (
		<AddLayerMenuDropdown onAdd={ onAdd } renderToggle={ renderToggle } />
	);
};

const AddLayerMenuDropdown = ( { onAdd, renderToggle } ) => (
	<Dropdown
		className="kubio-background-layers__add"
		contentClassName="kubio-background-layers__menu"
		popoverProps={ { placement: 'bottom-start' } }
		renderToggle={ renderToggle }
		renderContent={ ( { onClose } ) => (
			<MenuGroup>
				{ MENU_KINDS.map( ( type ) => (
					<MenuItem
						key={ type }
						// core's MenuItem puts its own class on the icon: the swatch goes inside it
						icon={
							<span>
								<span
									className="kubio-background-layers__swatch--menu"
									style={ MENU_SWATCHES[ type ] }
								/>
							</span>
						}
						iconPosition="left"
						info={ DESCRIPTIONS[ type ] }
						onClick={ () => {
							onAdd( type );
							onClose();
						} }
					>
						{ LABELS[ type ] }
					</MenuItem>
				) ) }
			</MenuGroup>
		) }
	/>
);

const typeOf = ( layer ) =>
	isPatternLayer( layer ) ? 'pattern' : layer?.source?.type || 'image';

// the most layers a background can have
const MAX_LAYERS = 10;

const isDesktopMedia = ( media ) => ! media || media === 'desktop';

// Layers over the background (image[1..]): Kubio's sortable list, as the shadows' — a row per layer with its swatch
// and kind, opening on its fields; drag to reorder (the first is drawn on top), duplicate, delete, add a gradient,
// an image or noise (a frosted grain). Every change writes the whole list. The list is the same on every device, edited
// on desktop only: a tablet or a phone shows its rows, not their settings — the renderers take a
// device's layers from the desktop (StyleRender::withDesktopLayers, merge.js), its own main background kept.
const BackgroundLayers = ( {
	layers = [],
	onChange,
	base,
	media = 'desktop',
} ) => {
	const onDesktop = isDesktopMedia( media );
	const atCap = layers.length >= MAX_LAYERS;
	const items = layers.map( ( layer, i ) => ( {
		...layer,
		id: i + 1,
		icon: false,
	} ) );
	const indexOf = ( id ) => items.findIndex( ( item ) => item.id === id );
	const update = ( index, patch ) =>
		onChange(
			layers.map( ( l, i ) =>
				i === index
					? {
							...l,
							...patch,
							source: { ...l.source, ...( patch.source || {} ) },
					  }
					: l
			)
		);

	const onSortEnd = ( { oldIndex, newIndex } ) => {
		const next = [ ...layers ];
		next.splice( newIndex, 0, next.splice( oldIndex, 1 )[ 0 ] );
		onChange( next );
	};
	const onDuplicate = ( id ) => {
		const i = indexOf( id );
		const next = [ ...layers ];
		next.splice( i + 1, 0, JSON.parse( JSON.stringify( layers[ i ] ) ) );
		onChange( next );
	};
	const onDelete = ( item, index ) =>
		onChange( layers.filter( ( l, i ) => i !== index ) );
	const add = ( type ) => onChange( [ NEW_LAYER[ type ], ...layers ] );
	// a layer replaced whole ( another kind: a pattern and grain )
	const replace = ( index, next ) =>
		onChange( layers.map( ( l, i ) => ( i === index ? next : l ) ) );

	// a pattern layer's or grain's tiles: another pattern ( its own opacity ) or grain
	const patternTiles = ( layer, index ) => (
		<SelectWithIconControl
			value={
				typeOf( layer ) === 'noise'
					? GRAIN
					: layer?.source?.pattern?.name
			}
			columns={ 4 }
			variant="previews"
			options={ PATTERN_TILES }
			onChange={ ( name ) =>
				replace(
					index,
					name === GRAIN
						? { ...NEW_LAYER.noise }
						: patternLayer( { name, vars: {}, options: {} } )
				)
			}
		/>
	);

	const fields = ( layer, index ) => {
		const type = typeOf( layer );
		const noise = layer?.source?.noise || {};
		const patternValue = layer?.source?.pattern || {};
		return (
			// a layer's sections fold, one open at a time ( a new layer opens with them folded )
			<FoldGroup>
				{ type === 'pattern' && (
					<>
						{ patternTiles( layer, index ) }
						<PatternSettings
							value={ patternValue }
							stacked
							leaveOut={ PATTERN_LEAVE_OUT }
							onChange={ ( path, next ) =>
								replace(
									index,
									patternLayer(
										set(
											cloneDeep( patternValue ),
											path,
											next
										),
										layer
									)
								)
							}
							// a reset: the pattern's default ( written: the layer is replaced whole ), the items
							// that repeat it with it
							onReset={ ( path, alsoPaths = [] ) => {
								const pattern = bgPatternById(
									patternValue.name
								);
								const defaultOf = ( one ) => {
									const key = one.split( '.' )[ 1 ];
									return (
										pattern?.defaults?.[ key ] ??
										pattern?.params?.find(
											( param ) => param.key === key
										)?.default
									);
								};
								const next = cloneDeep( patternValue );
								[ path, ...alsoPaths ].forEach( ( one ) =>
									set( next, one, defaultOf( one ) )
								);
								replace( index, patternLayer( next, layer ) );
							} }
							onReplace={ ( next ) =>
								replace( index, patternLayer( next, layer ) )
							}
						/>
						{ /* in % like the other opacities, kept as 0 – 1 */ }
						<ThrottledRangeControl
							label={ __( 'Opacity', 'kubio' ) }
							value={ Math.round( ( layer.opacity ?? 1 ) * 100 ) }
							min={ 0 }
							max={ 100 }
							step={ 1 }
							defaultSliderValue={ 100 }
							onChange={ ( percent ) =>
								update( index, { opacity: percent / 100 } )
							}
						/>
					</>
				) }
				{ type === 'gradient' && (
					<>
						{ /* the gradient: its thumbnail opens the presets ( the last level ), its settings fold */ }
						<InlineLabeledControl
							className="kubio-popover-options-button kubio-background-compact-row"
							label={ __( 'Gradient', 'kubio' ) }
						>
							<ThumbnailPopover
								label={ __( 'Pick another gradient', 'kubio' ) }
								popoverClass="kubio-gradient-popover"
								style={ {
									backgroundImage: layer.source?.gradient,
								} }
							>
								{ ( close ) => (
									<ComposedGradientControl
										view="presets"
										source={ layer.source }
										onPicked={ close }
										onChange={ ( nextSource ) =>
											update( index, {
												source: nextSource,
											} )
										}
									/>
								) }
							</ThumbnailPopover>
						</InlineLabeledControl>
						<FoldSection
							name="gradient"
							title={ __( 'Gradient settings', 'kubio' ) }
						>
							{ /* the same gradient control as the background's: the composed ones too ( a mesh's spots
							without the color under them ) */ }
							<ComposedGradientControl
								view="settings"
								source={ layer.source }
								onChange={ ( nextSource ) =>
									update( index, { source: nextSource } )
								}
							/>
						</FoldSection>
						<LayerPositionAndSize
							layer={ layer }
							onReplace={ ( next ) => replace( index, next ) }
						/>
						{ /* in % like the other opacities, kept as 0 – 1 */ }
						<ThrottledRangeControl
							label={ __( 'Opacity', 'kubio' ) }
							value={ Math.round( ( layer.opacity ?? 1 ) * 100 ) }
							min={ 0 }
							max={ 100 }
							step={ 1 }
							defaultSliderValue={ 100 }
							onChange={ ( percent ) =>
								update( index, { opacity: percent / 100 } )
							}
						/>
					</>
				) }
				{ type === 'image' && (
					<>
						{ /* the image: its thumbnail opens the media library */ }
						<InlineLabeledControl
							className="kubio-popover-options-button kubio-background-compact-row"
							label={ __( 'Image', 'kubio' ) }
						>
							<MediaThumbnail
								type="image"
								url={ layer.source?.url }
								label={ __( 'Change the image', 'kubio' ) }
								onSelect={ ( picked ) =>
									update( index, {
										source: { url: picked.url },
									} )
								}
							/>
						</InlineLabeledControl>
						<LayerPositionAndSize
							layer={ layer }
							onReplace={ ( next ) => replace( index, next ) }
						/>
					</>
				) }
				{ type === 'noise' && (
					<>
						{ patternTiles( layer, index ) }
						{ /* in % like the opacities, kept as 0 – 0.6 */ }
						<ThrottledRangeControl
							label={ __( 'Strength', 'kubio' ) }
							value={ Math.round(
								( noise.opacity ?? 0.12 ) * 100
							) }
							min={ 0 }
							max={ 60 }
							step={ 1 }
							onChange={ ( percent ) =>
								update( index, {
									source: {
										noise: {
											...noise,
											opacity: percent / 100,
										},
									},
								} )
							}
						/>
						<ThrottledRangeControl
							label={ __( 'Grain size', 'kubio' ) }
							value={ noise.size ?? 160 }
							min={ 40 }
							max={ 400 }
							onChange={ ( size ) =>
								update( index, {
									source: { noise: { ...noise, size } },
								} )
							}
						/>
					</>
				) }
			</FoldGroup>
		);
	};

	return (
		// the list as the panel's lists ( SortableCollapseGroupWithData ): its label, the rows, the add button; the help
		<>
			{ /* eslint-disable-next-line @wordpress/no-base-control-with-label-without-id */ }
			<BaseControl
				label={ layers.length ? __( 'Layers', 'kubio' ) : undefined }
				className="kubio-control kubio-background-layers"
			>
				{ !! layers.length && (
					<SortableAccordion
						allowDuplicate={ onDesktop && ! atCap }
						allowDelete={ onDesktop }
						allowDeleteLast
						sortDisable={ ! onDesktop }
						items={ items }
						tooltip={ false }
						onSortEnd={ onSortEnd }
						onDuplicate={ onDuplicate }
						onDelete={ onDelete }
						headingRenderer={ ( item ) => {
							return (
								<span className="kubio-background-layers__name">
									{ typeOf( item ) === 'pattern' ? (
										// a pattern: the picker's icon, at its own size
										<span className="kubio-background-layers__swatch kubio-background-layers__swatch--pattern">
											<span className="kubio-background-layers__swatch-tile">
												{ patternSwatch(
													item.source?.pattern
												) }
											</span>
										</span>
									) : (
										<span
											className="kubio-background-layers__swatch"
											style={ swatchStyle( item, base ) }
										/>
									) }
									{ LABELS[ typeOf( item ) ] }
								</span>
							);
						} }
						contentRendered={
							onDesktop
								? ( item, index ) =>
										fields( layers[ index ], index )
								: undefined
						}
					/>
				) }
				{ onDesktop && (
					<BaseControl>
						<AddLayerMenu
							onAdd={ add }
							renderToggle={ ( { isOpen, onToggle } ) => (
								<Button
									// outlined: the list's own action, not the panel's main one
									variant="secondary"
									className={
										'kubio-button-group-button sortable-collapse__add-button'
									}
									icon={ AddItemIcon }
									aria-expanded={ isOpen }
									disabled={ atCap }
									onClick={ onToggle }
								>
									{ __( 'Add layer', 'kubio' ) }
								</Button>
							) }
						/>
					</BaseControl>
				) }
			</BaseControl>
			{ /* a limit or a rule as Kubio's panels tell one (its ControlNotice: Background, Dividers, Effects), the
			   layers' purpose as help */ }
			{ ( ! onDesktop || atCap ) && (
				<ControlNotice
					className="kubio-background-layers__notice"
					content={
						! onDesktop
							? __(
									'Layers are the same on every device: they are edited on desktop.',
									'kubio'
							  )
							: sprintf(
									/* translators: %d: the most layers a background can have */
									__(
										'You can add up to %d layers.',
										'kubio'
									),
									MAX_LAYERS
							  )
					}
				/>
			) }
			{ onDesktop && ! atCap && (
				<p className="kubio-background-layers__help">
					{ __(
						'Layers go over the background: a shine, a picture, a pattern or grain.',
						'kubio'
					) }
				</p>
			) }
		</>
	);
};

/**
 * The panel's Layers row: a stack of the layers and a cog, both opening the layers' popup; with none, an empty slot
 * ( Add ) that opens the Add layer menu.
 *
 * @param {Object}   props
 * @param {Object[]} props.layers   the layers over the background ( image[1..] )
 * @param {Function} props.onChange ( layers ) => void, the whole list
 * @param {Object}   props.base     the block's background under the layers ( their swatches ): { image, color }
 * @param {string}   props.media    the device edited: the layers are edited on desktop only
 */
const BackgroundLayersRow = ( {
	layers = [],
	onChange,
	base,
	media = 'desktop',
} ) => {
	if ( ! layers.length && ! isDesktopMedia( media ) ) {
		// no layers to show, none to add here
		return null;
	}
	if ( ! layers.length ) {
		return (
			<InlineLabeledControl
				className="kubio-popover-options-button kubio-background-row"
				label={ __( 'Layers', 'kubio' ) }
			>
				<div className="kubio-background-row__triggers">
					{ /* the empty slot opens the Add layer menu */ }
					<AddLayerMenu
						onAdd={ ( type ) => onChange( [ NEW_LAYER[ type ] ] ) }
						renderToggle={ ( { isOpen, onToggle } ) => (
							<Button
								className="kubio-background-row__none"
								label={ __( 'Add a layer', 'kubio' ) }
								showTooltip
								aria-expanded={ isOpen }
								onClick={ onToggle }
							>
								{ __( 'Add', 'kubio' ) }
							</Button>
						) }
					/>
				</div>
			</InlineLabeledControl>
		);
	}
	return (
		<RowPopover
			label={ __( 'Layers', 'kubio' ) }
			popoverClass="kubio-background-control-popover"
			triggers={
				<>
					<ThumbnailStack
						label={ sprintf(
							// translators: %d: the number of layers
							__( 'The layers: %d', 'kubio' ),
							layers.length
						) }
						// each layer as the Layers list draws it ( the user, 2026-12-03 )
						swatches={ layers.map( ( layer ) =>
							layerSwatch( layer, base )
						) }
					/>
					<Button
						icon={ CogIcon }
						isSmall
						label={ __( 'Layers settings', 'kubio' ) }
						className="kubio-popover-options-button__options-item kubio-popover-options-icon"
					/>
				</>
			}
		>
			<div className="kubio-background-popup__body">
				<BackgroundLayers
					layers={ layers }
					onChange={ onChange }
					base={ base }
					media={ media }
				/>
			</div>
		</RowPopover>
	);
};

export { BackgroundLayers, BackgroundLayersRow };
