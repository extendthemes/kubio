import { BaseControl, Button, TabPanel } from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';
import {
	Fragment,
	useCallback,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from '@wordpress/element';
import Grid from 'react-virtualized/dist/es/Grid';
import { serializeGradient, ucwords } from '@kubio/utils';
import { chunk, isArray, map } from 'lodash';
import Fuse from 'fuse.js';
import tinycolor from 'tinycolor2';
import { useGradientParser } from '../custom-gradient-picker/utils';
import webGradients from './webgradients';
import CustomGradientPicker from '../custom-gradient-picker';
import CircularOptionPicker from '../circular-option-picker';
import {
	closeSmall,
	Icon,
	moreHorizontal,
	search as searchIcon,
} from '@wordpress/icons';
import { useInstanceId } from '@wordpress/compose';
import classnames from 'classnames';
import SeparatorHorizontalLine from '../separator-horizontal-line';
import { KubioPopover } from '../kubio-popover';
import { bgGradientPresets } from '@kubio/style-manager';

// A composed gradient ( Adrian's ready-made ones: several gradients, color-mix, calc, an oklch space ): the gradient
// parser can't read it, so it is compared as text and the custom gradient bar does not edit it
const isComposedGradient = ( value ) =>
	typeof value === 'string' &&
	( /color-mix\(|\bin ok(lch|lab)\b|calc\(|conic-gradient\(/.test( value ) ||
		( value.match( /-gradient\(/g ) || [] ).length > 1 );

// the composed gradients, as the gradients list shows them
const composedList = bgGradientPresets.map( ( preset ) => ( {
	key: preset.id,
	label: preset.label,
	gradient: preset.gradient,
} ) );

// the presets shown first ( the preset row of the gradient controls ): a gradient of gradients, light blue into the
// premium dark ( user )
const FEATURED_GRADIENTS = [
	'winter_neva',
	'shady_water',
	'high_flight',
	'deep_blue',
	'premium_dark',
];

// how light a gradient looks: the average relative luminance of its colors ( 0 dark, 1 light )
const getGradientLightness = ( gradient ) => {
	const colors = gradient.match( /#[0-9a-f]{6}/gi ) || [];
	if ( ! colors.length ) {
		return 0;
	}
	const luminance = ( hex ) =>
		[ 1, 3, 5 ]
			.map( ( start ) => parseInt( hex.substr( start, 2 ), 16 ) / 255 )
			.map( ( c ) =>
				c <= 0.03928
					? c / 12.92
					: Math.pow( ( c + 0.055 ) / 1.055, 2.4 )
			)
			.reduce(
				( sum, c, index ) =>
					sum + c * [ 0.2126, 0.7152, 0.0722 ][ index ],
				0
			);
	return (
		colors.reduce( ( sum, hex ) => sum + luminance( hex ), 0 ) /
		colors.length
	);
};

// the featured presets first, then the others from light to dark
const getSortedGradientKeys = () => {
	const featured = FEATURED_GRADIENTS.filter(
		( key ) => webGradients[ key ]
	);
	const others = Object.keys( webGradients )
		.filter( ( key ) => ! featured.includes( key ) )
		.sort(
			( a, b ) =>
				getGradientLightness( webGradients[ b ] ) -
				getGradientLightness( webGradients[ a ] )
		);
	return [ ...featured, ...others ];
};

const getGradientList = () => {
	return getSortedGradientKeys().map( ( itemValue ) => ( {
		key: itemValue,
		label: ucwords( itemValue.replace( /\_/gi, ' ' ) ),
		gradient: webGradients[ itemValue ],
	} ) );
};

const gradientList = getGradientList();

const filterGradients = ( search, gradients = gradientList ) => {
	if ( ! search ) {
		return gradients;
	}

	const fuse = new Fuse( gradients, {
		threshold: 0.2,
		location: 0,
		ignoreLocation: true,
		distance: 20,
		keys: [ 'label' ],
	} );

	return fuse.search( search ).map( ( found ) => found.item );
};

// the gradients grid: as wide as its columns plus its vertical scrollbar ( measured, 0 with overlay scrollbars ): a
// classic scrollbar ( Windows ) took its width from the columns, the grid scrolled sideways and cut the first column
const GradientsGrid = ( { width, ...props } ) => {
	const wrapperRef = useRef();
	const [ scrollbarWidth, setScrollbarWidth ] = useState( 0 );
	useLayoutEffect( () => {
		const grid = wrapperRef.current?.querySelector(
			'.ReactVirtualized__Grid'
		);
		if ( grid ) {
			setScrollbarWidth( grid.offsetWidth - grid.clientWidth );
		}
	}, [] );
	return (
		<div ref={ wrapperRef }>
			<Grid { ...props } width={ width + scrollbarWidth } />
		</div>
	);
};

// is a gradient the same as a preset: a composed one compared as text, its scheme colors read on both sides ( the
// parser can't read it ), a value the parser can't read ( typed by hand, another syntax ) matches no preset
const useIsSameGradient = () => {
	const { isSameGradient: isSameParsedGradient, parseVariableColor } =
		useGradientParser();
	return ( current, gradient ) => {
		if ( isComposedGradient( current ) || isComposedGradient( gradient ) ) {
			return (
				parseVariableColor( current ) === parseVariableColor( gradient )
			);
		}
		try {
			return isSameParsedGradient( current, gradient );
		} catch ( e ) {
			return false;
		}
	};
};

/**
 * The gradients to pick from: the Composed / Simple tabs ( with the composed gradients ), the search and the tiles. The
 * more gradients popup's content, and the gradient thumbnail's popup ( the background's Gradient row ).
 *
 * @param {Object}   props
 * @param {string}   props.value        the current gradient ( its tile marked, its kind's tab open first )
 * @param {boolean}  props.withComposed the composed gradients too, in their tab
 * @param {Function} props.onPick       ( gradient, key ) => void
 * @param {Object}   props.layout       the tiles: { columns, rows ( shown, the rest scroll ), tileWidth, tileHeight }
 * @param {string}   props.composedKey  the composed preset picked ( its id ): its gradient as written differs from the
 *                                      list's ( the color under it, its settings ), so its tile is told by its id
 */
const GradientPresets = ( {
	value,
	composedKey,
	withComposed = false,
	onPick,
	layout = {},
} ) => {
	const [ search, setSearchValue ] = useState( '' );
	// the popup opens on the current gradient's kind: a composed one picked, the Composed tab
	const currentKind =
		withComposed && isComposedGradient( value ) ? 'composed' : 'simple';
	const [ tab, setTab ] = useState( currentKind );
	useEffect( () => {
		setTab( currentKind );
	}, [ currentKind ] );
	const showsComposed = withComposed && tab === 'composed';
	// one look everywhere ( the more gradients popup, a gradient's thumbnail ): 3 per row, 3 rows shown, the rest scroll
	const {
		columns: perRow = 3,
		rows = 3,
		tileWidth: itemWidth = 96,
		tileHeight: itemHeight = 84,
	} = layout;
	const gridHeight = rows * itemHeight;

	const filteredGradients = filterGradients(
		search,
		showsComposed ? composedList : gradientList
	);
	const filteredGradientsToGrid = chunk( filteredGradients, perRow );
	const isSameGradient = useIsSameGradient();
	const searchInput = useRef();
	const instanceId = useInstanceId( GradientPresets );

	const cellRender = ( { columnIndex, key, rowIndex, style } ) => {
		const gradient = filteredGradientsToGrid[ rowIndex ][ columnIndex ];
		if ( ! gradient ) {
			return <Fragment key={ key } />;
		}

		return (
			<div
				className={ classnames(
					'kubio-gradient-popover__gradient-wrapper',
					'kubio-control'
				) }
				style={ style }
				key={ key }
			>
				{ /* eslint-disable-next-line jsx-a11y/click-events-have-key-events */ }
				<div
					className={ classnames( 'kubio-gradient-data-container', {
						'is-selected':
							( !! composedKey &&
								gradient.key === composedKey ) ||
							isSameGradient( value, gradient.gradient ),
					} ) }
					onClick={ () => onPick( gradient.gradient, gradient.key ) }
					role={ 'button' }
					tabIndex={ 0 }
				>
					<div
						className={ 'kubio-gradient-popover__gradient' }
						style={ { backgroundImage: gradient.gradient } }
					/>
					<div className={ 'kubio-gradient-popover__label' }>
						{ gradient.label }
					</div>
				</div>
			</div>
		);
	};

	return (
		<>
			{ /* the toolbar popovers' tab strip, as the Background overlay's; it opens on the current kind */ }
			{ withComposed && (
				<div className="kubio-gradient-popover__tabs">
					<TabPanel
						className="kubio-streched-tabs"
						initialTabName={ tab }
						onSelect={ setTab }
						tabs={ [
							{
								name: 'composed',
								title: __( 'Composed', 'kubio' ),
							},
							{
								name: 'simple',
								title: __( 'Simple', 'kubio' ),
							},
						] }
					>
						{ () => null }
					</TabPanel>
				</div>
			) }
			<div className={ 'kubio-gradient-popover__input-wrapper' }>
				<input
					ref={ searchInput }
					id={ `block-editor-kubio-inserter__search-${ instanceId }` }
					className="block-editor-kubio-inserter__search-input kubio-gradient-search-input"
					/* eslint-disable-next-line jsx-a11y/no-autofocus */
					autoFocus
					placeholder={ __( 'Search gradient', 'kubio' ) }
					onChange={ ( event ) =>
						setSearchValue( event.target.value )
					}
					autoComplete="off"
					value={ search || '' }
				/>
				<div className="block-editor-kubio-inserter__search-icon">
					{ !! search && (
						<Button
							className={ 'kubio-gradient-reset-button' }
							size={ 20 }
							icon={ closeSmall }
							label={ __( 'Reset search', 'kubio' ) }
							onClick={ () => {
								setSearchValue( '' );
								searchInput.current.focus();
							} }
						/>
					) }
					{ ! search && <Icon size={ 20 } icon={ searchIcon } /> }
				</div>
			</div>
			<GradientsGrid
				rowCount={ filteredGradientsToGrid.length }
				columnCount={ perRow }
				columnWidth={ itemWidth }
				width={ itemWidth * perRow }
				rowHeight={ itemHeight }
				height={ gridHeight }
				cellRenderer={ cellRender }
			/>
		</>
	);
};

const GradientPickerPopover = ( {
	value,
	onChange,
	presetsNumber = 6,
	withPreviewer = true,
	// the composed gradients too: a row above the simple ones, a tab in the more gradients popup
	withComposed = false,
	// ( gradient, presetId ) => void, for a composed one written as it is
	onComposedChange,
	// the control's label: with the composed gradients, the more button sits next to it
	label,
	// false when a composed gradient is picked: its settings show, not the custom gradient
	showCustomLabel = true,
	// the composed preset picked ( its id ), told by it ( GradientPresets )
	composedKey,
} ) => {
	const moreGradientsRef = useRef();
	const gradientPickerRef = useRef();
	const outerRef = useRef();
	const isSameGradient = useIsSameGradient();
	const kubioPopupRef = useRef();

	const updateGradientValue = useCallback(
		( gradient, key ) => {
			kubioPopupRef?.current?.close();
			const composed = composedList.find(
				( item ) => item.key === key && item.gradient === gradient
			);
			if ( composed && onComposedChange ) {
				onComposedChange( gradient, composed.key );
				return;
			}
			onChange( gradient );
		},
		[ onChange, onComposedChange, kubioPopupRef.current ]
	);

	// the composed preset picked is told by its id ( its gradient as written differs from the list's ), a simple one by
	// its gradient
	const isCurrent = ( item ) =>
		( !! composedKey && item.key === composedKey ) ||
		isSameGradient( value, item.gradient );

	const optionsOf = ( gradients ) =>
		map( gradients, ( { key, gradient, label: name } ) => (
			<CircularOptionPicker.Option
				key={ key }
				value={ gradient }
				isSelected={ isCurrent( { key, gradient } ) }
				tooltipText={
					name ||
					// translators: %s: gradient code e.g: "linear-gradient(90deg, rgba(98,16,153,1) 0%, rgba(172,110,22,1) 100%);".
					sprintf( __( 'Gradient code: %s', 'kubio' ), gradient )
				}
				style={ { color: 'rgba( 0,0,0,0 )', background: gradient } }
				onClick={ () => updateGradientValue( gradient, key ) }
				aria-label={
					name
						? // translators: %s: The name of the gradient e.g: "Angular red to blue".
						  sprintf( __( 'Gradient: %s', 'kubio' ), name )
						: sprintf(
								// translators: %s: gradient code e.g: "linear-gradient(90deg, rgba(98,16,153,1) 0%, rgba(172,110,22,1) 100%);".
								__( 'Gradient code: %s', 'kubio' ),
								gradient
						  )
				}
			/>
		) );
	// with the composed gradients: three of each in one row ( the more button holds them all, in tabs )
	const rowCount = withComposed ? 3 : presetsNumber;
	// the gradient picked from the more popup shows in its row, first and selected, the row's last one out — the row
	// stayed the same six and nothing in it said which was on
	const rowOf = ( list ) => {
		const at = list.findIndex( isCurrent );
		return at >= rowCount
			? [ list[ at ], ...list.slice( 0, rowCount - 1 ) ]
			: list.slice( 0, rowCount );
	};
	const gradientOptions = optionsOf( rowOf( gradientList ) );
	const composedOptions = withComposed
		? optionsOf( rowOf( composedList ) )
		: null;

	// with the composed gradients the more button sits next to the label: a Kubio icon button ( like the cog ), the
	// picker's icon; in the presets row the round more option
	const moreButton = withComposed ? (
		<Button
			ref={ moreGradientsRef }
			// the box shadow presets' button ( PreviewBoxControl ): the same icon and look
			className="kubio-preview-box-control__button kubio-gradient-more-button"
			icon={ moreHorizontal }
			label={ __( 'All gradients', 'kubio' ) }
			showTooltip
		/>
	) : (
		<CircularOptionPicker.Option
			ref={ moreGradientsRef }
			className={ 'kubio-more-gradients-circle' }
			key={ 'more-gradients' }
			value={ value }
			tooltipText={ __( 'See more gradient presets', 'kubio' ) }
			// the border is in the css ( the soft line in the kubio editor )
			style={ { color: 'white' } }
			aria-label={ __( 'See more gradient presets', 'kubio' ) }
		>
			<Icon icon={ moreHorizontal } fill={ '#1e1e1e' } />
		</CircularOptionPicker.Option>
	);

	let wrapperStyle = {};

	if ( ! withPreviewer ) {
		wrapperStyle = {
			padding: 0,
			border: 0,
		};
	}

	return (
		<BaseControl>
			{ withComposed ? (
				<>
					<div className="kubio-gradient-select-header">
						<span className="kubio-gradient-select-header__label">
							{ label }
						</span>
						{ moreButton }
					</div>
					<div
						ref={ outerRef }
						className="kubio-gradient-select-container kubio-gradient-select-container--split"
					>
						<CircularOptionPicker options={ composedOptions } />
						<span className="kubio-gradient-select-divider" />
						<CircularOptionPicker options={ gradientOptions } />
					</div>
				</>
			) : (
				// eslint-disable-next-line jsx-a11y/click-events-have-key-events
				<div
					ref={ outerRef }
					className="kubio-gradient-select-container"
				>
					<CircularOptionPicker options={ gradientOptions } />
					{ moreButton }
				</div>
			) }

			{ /* the line only above the preview: without it the custom gradient is part of the presets ( user ); popovers hide the preview in css */ }
			{ withPreviewer && (
				<SeparatorHorizontalLine className="kubio-gradient-preview-separator" />
			) }

			{ /* eslint-disable-next-line @wordpress/no-base-control-with-label-without-id */ }
			<BaseControl
				label={
					showCustomLabel
						? __( 'Custom gradient', 'kubio' )
						: undefined
				}
			>
				<div
					className={ 'kubio-gradient-picker-container' }
					role="button"
					tabIndex="0"
					ref={ gradientPickerRef }
					style={ wrapperStyle }
				>
					<div
						className={ 'kubio-gradient-picker-preview' }
						style={ { backgroundImage: value } }
					/>

					<div className={ 'kubio-gradient-popover-ref' }>
						<KubioPopover
							size="auto"
							position="middle left"
							ref={ kubioPopupRef }
							className={ 'kubio-gradient-popover' }
							buttonRef={ moreGradientsRef }
							// with the composed gradients the more button is next to the label: the popup opens from it
							anchorRef={
								withComposed ? moreGradientsRef : outerRef
							}
						>
							<GradientPresets
								value={ value }
								withComposed={ withComposed }
								composedKey={ composedKey }
								onPick={ updateGradientValue }
							/>
						</KubioPopover>
					</div>
				</div>
			</BaseControl>
		</BaseControl>
	);
};

const setGradientAlpha = ( gradient, alpha, parseGradient ) => {
	const parsedGradient = parseGradient( gradient );

	parsedGradient.colorStops.forEach( ( item ) => {
		if ( ! isArray( item.value ) ) {
			const color = tinycolor( item.value );
			item.type = 'rgba';
			item.value = [ color._r, color._g, color._b, alpha ];
		} else {
			item.type = 'rgba';
			item.value[ 3 ] = alpha;
		}
	} );
	gradient = serializeGradient( parsedGradient );

	return gradient;
};

const GradientControlWithPresets = ( {
	value,
	onChange,
	label = __( 'Gradient', 'kubio' ),
	forceAlpha = false,
	presetsNumber = 6,
	withPreviewer = true,
	forceAlphaForPreset = false,
	showExternalOpacityControl = false,
	// the composed gradients ( Adrian's ready-made ones ) next to the simple ones: the background's Gradient type
	withComposed = false,
	// ( gradient, presetId ) => void: a composed one picked ( the caller keeps its settings )
	onComposedChange,
	// () => element: a composed gradient's settings, in place of the custom gradient
	renderComposed,
	// what it shows: all of it ( the presets row, then the custom gradient or the composed settings ), only the presets
	// to pick from ( a gradient thumbnail's popup ), or only the settings ( the gradient cog's popup )
	view = 'all',
	// after a preset is picked in the presets view ( its popup closes )
	onPicked,
	// the presets view's tiles ( GradientPresets' layout )
	presetsLayout,
	// the composed preset picked ( its id ), its tile marked
	composedKey,
} ) => {
	const [ localValue, setLocalValue ] = useState( value );
	const {
		parseVariableColor,
		parseGradient,
		transformGradientColorsToVariables,
	} = useGradientParser();
	useEffect( () => {
		const valueToCompare = parseVariableColor( value );
		if ( valueToCompare !== localValue ) {
			setLocalValue( valueToCompare );
		}
	}, [ value ] );

	const setGradient = ( newValue ) => {
		if ( forceAlpha !== false ) {
			newValue = setGradientAlpha( newValue, forceAlpha, parseGradient );
		}
		setLocalValue( newValue );
		newValue = transformGradientColorsToVariables( newValue );
		onChange( newValue );
	};

	// a composed gradient is written as it is: its colors are the color scheme's already, the parser can't read it
	const setComposedGradient = ( newValue, presetId ) => {
		setLocalValue( newValue );
		if ( onComposedChange ) {
			onComposedChange( newValue, presetId );
			return;
		}
		onChange( newValue );
	};
	const composed = isComposedGradient( localValue );

	const setPresetGradient = ( newValue ) => {
		if ( forceAlphaForPreset !== false ) {
			newValue = setGradientAlpha(
				newValue,
				forceAlphaForPreset,
				parseGradient
			);
		}
		setGradient( newValue );
	};

	useEffect( () => {
		if ( forceAlpha !== false && localValue ) {
			const newValue = setGradientAlpha(
				localValue,
				forceAlpha,
				parseGradient
			);
			setLocalValue( newValue );
		}
	}, [ forceAlpha ] );

	const className = classnames(
		'kubio-gradient-picker-wrapper',
		'kubio-control',
		{
			'kubio-is-kubio-editor': window.isKubioBlockEditor,
			'kubio-is-default-editor': ! window.isKubioBlockEditor,
		}
	);

	if ( view === 'presets' ) {
		return (
			<div
				className={ classnames( className, 'kubio-gradient-presets' ) }
			>
				<GradientPresets
					value={ localValue }
					withComposed={ withComposed }
					composedKey={ composedKey }
					layout={ presetsLayout }
					onPick={ ( gradient, key ) => {
						const composedPreset = composedList.find(
							( item ) =>
								item.key === key && item.gradient === gradient
						);
						if ( composedPreset ) {
							setComposedGradient( gradient, key );
						} else {
							setPresetGradient( gradient );
						}
						onPicked?.();
					} }
				/>
			</div>
		);
	}

	const settings = (
		<>
			{ composed && renderComposed && renderComposed() }
			{ composed && ! renderComposed && (
				<p className="kubio-gradient-composed-note">
					{ __(
						'A composed gradient: its colors follow the color scheme. Pick a simple one to edit the colors and the angle.',
						'kubio'
					) }
				</p>
			) }
			{ ! composed && (
				<div className={ 'kubio-gradient-custom-picker' }>
					<CustomGradientPicker
						value={ localValue }
						onChange={ setGradient }
						alpha={ true }
						showExternalOpacityControl={
							showExternalOpacityControl
						}
					/>
				</div>
			) }
		</>
	);

	if ( view === 'settings' ) {
		return <div className={ className }>{ settings }</div>;
	}

	return (
		<div className={ className }>
			{ /* with the composed gradients the label is the presets' header, the more button next to it */ }
			{ ! withComposed && (
				<BaseControl className="kubio-gradient-picker__label">
					{ label }
				</BaseControl>
			) }
			<GradientPickerPopover
				label={ label }
				// the background's gradient ( with the composed ones ): the bar under the presets, no "Custom gradient" label
				showCustomLabel={ ! composed && ! withComposed }
				value={ localValue }
				onChange={ setPresetGradient }
				onComposedChange={ setComposedGradient }
				presetsNumber={ presetsNumber }
				withPreviewer={ withPreviewer }
				withComposed={ withComposed }
				composedKey={ composedKey }
			/>
			{ settings }
		</div>
	);
};
export { GradientPickerPopover, GradientPresets, isComposedGradient };
export default GradientControlWithPresets;
