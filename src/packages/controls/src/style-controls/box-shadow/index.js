import {
	Button,
	FormToggle,
	TabPanel,
	// eslint-disable-next-line @wordpress/no-unsafe-wp-apis
	__experimentalNumberControl as NumberControl,
} from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';

import { AddItemIcon, ResetIcon } from '@kubio/icons';
import { types } from '@kubio/style-manager';
import { useEffect, useRef, useState } from '@wordpress/element';
import classnames from 'classnames';
import _ from 'lodash';
import {
	ColorIndicatorPopover,
	InlineLabeledControl,
	PreviewBoxControl,
	SortableAccordion,
} from '../../components';
import { BoxShadowCustomControl } from './box-shadow-custom';
import { BoxShadowPopup } from './box-shadow-popup';
import { BoxShadowPresetsControl } from './box-shadow-presets/presets-control';
import { useUIVersion } from '@kubio/core-hooks';
import { ControlNotice } from '../../notices';
const tabs = [
	{
		name: 'preset',
		// title: __('Preset', 'kubio'),
		className: 'tab-preset',
		control: BoxShadowPresetsControl,
	},
	{
		name: 'custom',
		title: __( 'Custom', 'kubio' ),
		className: 'tab-custom',
		control: BoxShadowCustomControl,
	},
];

const BoxShadowControl = ( props ) => {
	const {
		value,
		onChange,
		onReset = _.noop,
		showReset = false,
		label = __( 'Box shadow', 'kubio' ),
	} = props;

	const { mergedValue, localEnabledValue, onEnabledChange } =
		useGetMergedValue( { value, onChange } );

	return (
		<>
			<InlineLabeledControl
				className={
					'kubio-popover-options-button-canvas kubio-box-shadow-label'
				}
				label={ label }
			>
				<div className={ 'kubio-popover-options-button__toggle' }>
					<FormToggle
						checked={ localEnabledValue }
						onChange={ onEnabledChange }
					/>
				</div>
				{ showReset && (
					<Button
						isSmall
						icon={ ResetIcon }
						label={ __( 'Reset', 'kubio' ) }
						className={
							'kubio-popover-options-icon kubio-color-indicator-popover-reset-icon'
						}
						onClick={ onReset }
					/>
				) }
			</InlineLabeledControl>
			{ localEnabledValue && (
				<BoxShadowContent
					{ ...props }
					mergedValue={ mergedValue }
					enabled={ localEnabledValue }
				/>
			) }
		</>
	);
};

// the first (and only) row open
const SINGLE_LAYER_OPEN = [ 1 ];

// at most this many shadows on an element ( the list grew without end, 25 rows)
export const MAX_LAYERS = 10;

/**
 * Where an item at `index` is after the list's item at `from` moved to `to`.
 *
 * @param {number} index
 * @param {number} from
 * @param {number} to
 * @return {number} its new index
 */
export const movedIndex = ( index, from, to ) => {
	if ( index === from ) {
		return to;
	}
	if ( from < index && index <= to ) {
		return index - 1;
	}
	if ( to <= index && index < from ) {
		return index + 1;
	}
	return index;
};

const defaultLayer = () => ( { ...types.props.boxShadow.default.layers[ 0 ] } );

// Every layer of the value, each completed from the default layer (what BoxShadow.php draws).
const layersOf = ( value ) => {
	const layers =
		Array.isArray( value?.layers ) && value.layers.length
			? value.layers
			: [ {} ];
	return layers.map( ( layer ) => _.merge( defaultLayer(), layer ) );
};

const layerCss = ( { inset, x, y, blur, spread, color } ) =>
	`${
		inset ? 'inset ' : ''
	}${ x }px ${ y }px ${ blur }px ${ spread }px ${ color }`;

function useGetMergedValue( { value: currentValue_ = {}, onChange } ) {
	const { enabled } = currentValue_ || {};
	const layers = layersOf( currentValue_ );
	const mergedValue = layers[ 0 ];

	const [ localEnabledValue, setLocalEnabledValue ] = useState( !! enabled );

	// a boolean: an unset value made the toggle an uncontrolled input (a react warning)
	useEffect( () => {
		if ( localEnabledValue !== !! enabled ) {
			setLocalEnabledValue( !! enabled );
		}
	}, [ enabled ] );

	const onEnabledChange = () => {
		const newValue = ! localEnabledValue;
		setLocalEnabledValue( newValue );
		onChange( {
			enabled: newValue,
		} );
	};

	return {
		mergedValue,
		layers,
		localEnabledValue,
		onEnabledChange,
	};
}

// A shadow is a list of layers (a CSS box-shadow list), shown as Kubio's sortable list (as the slideshow's images): a row
// per layer — its swatch, its name — opening on that layer's fields; drag to reorder, duplicate, delete, "Add a shadow
// layer". Every change writes the whole list (the wrappers replace arrays).
function BoxShadowContent( props ) {
	const { value, onChange, allowInset } = props;
	const layers = layersOf( value );
	const [ selected, setSelected ] = useState( 0 );
	const previewBoxControlRef = useRef();

	const writeLayers = ( next ) => onChange( { layers: next } );
	const updateLayer = ( index, propName, propValue ) =>
		writeLayers(
			layers.map( ( l, i ) =>
				i === index ? { ...l, [ propName ]: propValue } : l
			)
		);

	const items = layers.map( ( layer, i ) => ( {
		...layer,
		id: i + 1,
		icon: false,
	} ) );
	const indexOf = ( id ) => items.findIndex( ( item ) => item.id === id );

	// a layer added opens, and is the one the presets and the custom tab act on: a copy of the last one, it read as no
	// change in a list of closed rows
	const [ opened, setOpened ] = useState( null );
	// the layer the presets act on, opened: it follows its layer when the list changes — after a drag the presets went to
	// whichever layer was now at the old place, the first
	const select = ( index ) => {
		setSelected( index );
		setOpened( [ index + 1 ] );
	};
	const atCap = layers.length >= MAX_LAYERS;

	const onSortEnd = ( { oldIndex, newIndex } ) => {
		const next = [ ...layers ];
		next.splice( newIndex, 0, next.splice( oldIndex, 1 )[ 0 ] );
		writeLayers( next );
		select(
			movedIndex(
				Math.min( selected, layers.length - 1 ),
				oldIndex,
				newIndex
			)
		);
	};
	const onDuplicate = ( id ) => {
		if ( atCap ) {
			return;
		}
		const i = indexOf( id );
		const next = [ ...layers ];
		next.splice( i + 1, 0, { ...layers[ i ] } );
		writeLayers( next );
		select( i + 1 );
	};
	const onDelete = ( item, index ) => {
		if ( layers.length < 2 ) {
			return;
		}
		writeLayers( layers.filter( ( l, i ) => i !== index ) );
		const current = Math.min( selected, layers.length - 1 );
		select(
			index < current
				? current - 1
				: Math.min( current, layers.length - 2 )
		);
	};
	const addLayer = () => {
		if ( atCap ) {
			return;
		}
		writeLayers( [ ...layers, { ...layers[ layers.length - 1 ] } ] );
		select( layers.length );
	};

	const closePopup = () => {
		try {
			previewBoxControlRef.current.close();
		} catch ( e ) {}
	};

	// The custom tab speaks of one layer: it acts on the layer last opened in the list, and what it gives back replaces
	// it. A preset is the whole shadow (presets-control.js): it replaces the list, in its own colours (the owner, 12
	// November 2026: "preseturile nu inlocuiesc tot arayul").
	const current = Math.min( selected, layers.length - 1 );
	const onPresetChange = ( fromPreset ) => {
		closePopup();
		const next = _.get( fromPreset, 'layers', [] );
		if ( next.length ) {
			writeLayers( next );
			select( 0 );
		}
	};
	const onTabChange = ( fromTab ) => {
		closePopup();
		const picked = _.get( fromTab, [ 'layers', 0 ], {} );
		writeLayers(
			layers.map( ( l, i ) =>
				i === current ? { ...l, ..._.omit( picked, [ 'color' ] ) } : l
			)
		);
	};

	const previewBoxContent = (
		<div
			className="kubio-box-shadow-preview"
			style={ { boxShadow: layers.map( layerCss ).join( ', ' ) } }
		/>
	);

	const previewBoxPopup = (
		<TabPanel
			className={ 'kubio-streched-tabs kubio-box-shadow-tab' }
			tabs={ tabs }
		>
			{ ( tab ) => {
				const TabControl = tab.control;
				const preset = tab.name === 'preset';
				return (
					<TabControl
						{ ...props }
						value={
							preset
								? { ...value, layers }
								: { ...value, layers: [ layers[ current ] ] }
						}
						onChange={ preset ? onPresetChange : onTabChange }
						className={ classnames(
							'kubio-box-shadow-tab',
							props.className
						) }
					/>
				);
			} }
		</TabPanel>
	);

	const layerFields = ( layer, index ) => {
		const change = ( prop ) => ( newValue ) =>
			updateLayer( index, prop, newValue );
		const { x, y, blur, spread, color } = layer;
		const inset = layer.inset || '';
		return (
			<>
				<div className="kubio-box-shadow-values-container">
					<div className="kubio-box-shadow-inputs-container">
						<NumberControl
							label={ __( 'X', 'kubio' ) }
							value={ x }
							onChange={ change( 'x' ) }
							min={ -100 }
							max={ 100 }
						/>
						<NumberControl
							label={ __( 'Y', 'kubio' ) }
							value={ y }
							onChange={ change( 'y' ) }
							min={ -100 }
							max={ 100 }
						/>
						<NumberControl
							label={ __( 'Blur', 'kubio' ) }
							value={ blur }
							onChange={ change( 'blur' ) }
							min={ 0 }
							max={ 100 }
						/>
						<NumberControl
							label={
								// translators: a size, not a verb: how far a box shadow grows beyond the element ( CSS spread radius ), or how far a background pattern spot spreads
								__( 'Spread', 'kubio' )
							}
							value={ spread }
							onChange={ change( 'spread' ) }
							min={ -100 }
							max={ 100 }
						/>
					</div>
				</div>

				<InlineLabeledControl
					className={ 'kubio-box-shadow-color' }
					label={ __( 'Color', 'kubio' ) }
				>
					<ColorIndicatorPopover
						value={ color }
						onChange={ change( 'color' ) }
					/>
				</InlineLabeledControl>

				{ ( allowInset || layers.length > 1 || !! inset ) && (
					<InlineLabeledControl
						className={ 'kubio-popover-options-button-canvas' }
						label={ __( 'Inset', 'kubio' ) }
					>
						<div
							className={ 'kubio-popover-options-button__toggle' }
						>
							<FormToggle
								checked={ !! inset }
								onChange={ () =>
									change( 'inset' )( inset ? '' : 'inset' )
								}
							/>
						</div>
					</InlineLabeledControl>
				) }
			</>
		);
	};

	const { uiVersion } = useUIVersion();

	return (
		<>
			<PreviewBoxControl
				popoverPosition={ uiVersion === 2 ? 'top right' : 'top left' }
				ref={ previewBoxControlRef }
				popoverContent={ previewBoxPopup }
				previewContent={ previewBoxContent }
				className={ 'kubio-box-shadow-control' }
			/>

			{ /* always the list, a single layer too (opened): the controls don't change when a layer is added */ }
			<div className="kubio-box-shadow-layers">
				<SortableAccordion
					allowDuplicate={ ! atCap }
					items={ items }
					tooltip={ false }
					activeItems={
						layers.length === 1 ? SINGLE_LAYER_OPEN : opened
					}
					onSortEnd={ onSortEnd }
					onDuplicate={ onDuplicate }
					onDelete={ onDelete }
					onSelect={ ( item ) => setSelected( indexOf( item.id ) ) }
					headingRenderer={ ( item ) => (
						<span className="kubio-box-shadow-layers__name">
							<span
								className="kubio-box-shadow-layers__swatch"
								style={ {
									boxShadow: layerCss( {
										...item,
										x: Math.sign( item.x ) * 2,
										y: Math.sign( item.y ) * 2,
										blur: Math.min( item.blur, 4 ),
										spread: 0,
									} ),
								} }
							/>
							{ item.inset
								? __( 'Inner shadow', 'kubio' )
								: __( 'Shadow', 'kubio' ) }
							<span className="kubio-box-shadow-layers__values">
								{ `${ item.x } ${ item.y } ${ item.blur }` }
							</span>
						</span>
					) }
					contentRendered={ ( item, index ) =>
						layerFields( layers[ index ], index )
					}
				/>
			</div>

			<Button
				isPrimary
				className={
					'kubio-button-group-button sortable-collapse__add-button'
				}
				onClick={ addLayer }
				icon={ AddItemIcon }
				disabled={ atCap }
			>
				{ __( 'Add layer', 'kubio' ) }
			</Button>
			{ atCap && (
				<ControlNotice
					className="kubio-box-shadow-layers__cap"
					content={ sprintf(
						/* translators: %d: the most shadow layers an element can have */
						__( 'You can add up to %d shadows.', 'kubio' ),
						MAX_LAYERS
					) }
				/>
			) }
		</>
	);
}

export {
	BoxShadowControl,
	BoxShadowContent,
	useGetMergedValue,
	BoxShadowPopup,
};
