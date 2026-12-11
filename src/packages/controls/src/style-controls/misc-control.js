import {
	WithDataPathTypes,
	useDataHelperDefaultOptionsContext,
	useKubioBlockContext,
} from '@kubio/core';
import { __ } from '@wordpress/i18n';
import { InputControlWithPath } from './wrappers/input-wrapper';
import { SelectControlWithPath } from './wrappers/select-control';
import { RangeWithUnitWithPath } from './wrappers/range-with-unit-wrapper';
import { BaseControl, Button } from '@wordpress/components';
import { useDispatch } from '@wordpress/data';
import { STORE_KEY } from '@kubio/constants';
import { isFunction } from 'lodash';

const overflowValues = {
	VISIBLE: 'visible',
	HIDDEN: 'hidden',
	// HIDDEN_HORIZONTAL: 'hidden visible',
	// HIDDEN_VERTICAL: 'visible hidden',
};

const overflowOptions = [
	{ label: __( 'Visible', 'kubio' ), value: overflowValues.VISIBLE },
	{ label: __( 'Hidden', 'kubio' ), value: overflowValues.HIDDEN },
];

// A block's position: its `position` prop at the device being edited — a class a device on the element the block places
// (its wrapper, or the one its elementsByName marks `position: true`: a column's container), its offsets that element's
// style (style-manager's utils/position.js, Kubio\Core\Utils::positionByMedia). The empty value is the desktop's on a
// tablet or a phone, nothing on a desktop, so a block keeps the position its own CSS gives it.
const positionOptions = [
	{ label: __( 'Default', 'kubio' ), value: '' },
	{ label: __( 'Static', 'kubio' ), value: 'static' },
	{ label: __( 'Relative', 'kubio' ), value: 'relative' },
	{ label: __( 'Absolute', 'kubio' ), value: 'absolute' },
	{ label: __( 'Fixed', 'kubio' ), value: 'fixed' },
	{ label: __( 'Sticky', 'kubio' ), value: 'sticky' },
];

// Offsets and size (the style manager's top / right / bottom / left buckets, width / height and their min / max): the
// offsets shown when the element has a position of its own or already holds one, the size always — so every value a
// block carries stays one the panel shows and edits.
const OFFSET_UNITS = [ 'px', '%' ];
const OFFSET_RANGES = {
	px: { min: -1000, max: 2000, step: 1 },
	'%': { min: -100, max: 200, step: 0.1 },
};
// a size may also be the screen's height (a panel as tall as the screen, a row of a least height in it)
const SIZE_UNITS = [ 'px', '%', 'vh' ];
const SIZE_RANGES = { ...OFFSET_RANGES, vh: { min: 0, max: 200, step: 1 } };
const OFFSETS = [
	{ path: 'top', label: __( 'Top', 'kubio' ) },
	{ path: 'right', label: __( 'Right', 'kubio' ) },
	{ path: 'bottom', label: __( 'Bottom', 'kubio' ) },
	{ path: 'left', label: __( 'Left', 'kubio' ) },
];
// the element's size and its bounds: for any element, positioned or not
const SIZES = [
	{ path: 'width', label: __( 'Width', 'kubio' ) },
	{ path: 'height', label: __( 'Height', 'kubio' ) },
	{ path: 'minWidth', label: __( 'Min width', 'kubio' ) },
	{ path: 'maxWidth', label: __( 'Max width', 'kubio' ) },
	{ path: 'minHeight', label: __( 'Min height', 'kubio' ) },
	{ path: 'maxHeight', label: __( 'Max height', 'kubio' ) },
];

// style rows by default; a prop's at the device being edited with `prop` (the position's offsets: `position.<side>`)
const RangeRows = ( { rows, units, ranges, prop = false } ) =>
	rows.map( ( { path, label } ) => (
		<RangeWithUnitWithPath
			key={ path }
			label={ label }
			path={ prop ? `position.${ path }` : path }
			type={ prop ? WithDataPathTypes.PROP : WithDataPathTypes.STYLE }
			{ ...( prop ? { media: 'auto' } : {} ) }
			units={ units }
			optionsByUnit={ ranges }
		/>
	) );

const isSet = ( v ) => v !== undefined && v !== null && v !== '';
const isOffset = ( v ) =>
	isSet( v ) && ( typeof v !== 'object' || isSet( v.value ) );

// The block's position and, under it, its offsets — only while it has a position or already holds an offset —, at the
// device being edited (a field it doesn't set there is the desktop's); in the normal state only: a prop has no states.
const PositionControls = () => {
	const { dataHelper } = useKubioBlockContext() || {};
	const { defaultOptions = {} } = useDataHelperDefaultOptionsContext() || {};
	if (
		! dataHelper ||
		( defaultOptions.state && defaultOptions.state !== 'normal' )
	) {
		return null;
	}
	const read = ( field ) => {
		const own = dataHelper.getProp( `position.${ field }`, undefined, {
			media: 'current',
		} );
		return isSet( own ) ? own : dataHelper.getProp( `position.${ field }` );
	};
	const type = read( 'type' );
	const holdsOne = OFFSETS.some( ( { path } ) => isOffset( read( path ) ) );
	return (
		<>
			<SelectControlWithPath
				path="position.type"
				type={ WithDataPathTypes.PROP }
				media="auto"
				options={ positionOptions }
				defaultValue=""
				label={ __( 'Position', 'kubio' ) }
				inlineLabel={ false }
			/>
			{ ( ( isSet( type ) && type !== 'static' ) || holdsOne ) && (
				<RangeRows
					rows={ OFFSETS }
					units={ OFFSET_UNITS }
					ranges={ OFFSET_RANGES }
					prop
				/>
			) }
		</>
	);
};

/**
 * Advanced → Layout: the element's size and bounds (width, height, their min / max), the block's place (its position
 * prop and its offsets when it has one), the element's z-index and what shows past its edges (overflow) — Misc keeps
 * the anchor, the classes and the CSS.
 */
const LayoutControl = () => (
	<>
		<RangeRows rows={ SIZES } units={ SIZE_UNITS } ranges={ SIZE_RANGES } />
		<PositionControls />
		<InputControlWithPath
			numeric
			path="zIndex"
			label={ __( 'Z Index', 'kubio' ) }
		/>
		<SelectControlWithPath
			path="overflow"
			options={ overflowOptions }
			defaultValue="visible"
			label={ __( 'Overflow option', 'kubio' ) }
			inlineLabel={ false }
		/>
	</>
);

const MiscControl = () => {
	const { openNestedSidebar } = useDispatch( STORE_KEY ) || {};
	const { clearSelectedBlock } = useDispatch( 'core/block-editor' );

	const openCustomCssMenu = () => {
		clearSelectedBlock();
		setTimeout( () => {
			if ( isFunction( openNestedSidebar ) ) {
				openNestedSidebar( 'site-settings', 'additional-css' );
			}
		}, 500 );
	};

	return (
		<>
			<InputControlWithPath
				label={ __( 'HTML anchor (ID)', 'kubio' ) }
				type={ WithDataPathTypes.ATTRIBUTE }
				defaultValue={ '' }
				path={ 'anchor' }
				className={ 'kubio-preserve-caps' }
			/>
			<InputControlWithPath
				label={ __( 'Additional CSS class(es)', 'kubio' ) }
				type={ WithDataPathTypes.ATTRIBUTE }
				defaultValue={ '' }
				path={ 'className' }
				className={ 'kubio-preserve-caps' }
			/>

			<BaseControl>
				<Button
					isPrimary
					onClick={ openCustomCssMenu }
					className={ 'kubio-button-100' }
				>
					{ __( 'Edit custom CSS', 'kubio' ) }
				</Button>
			</BaseControl>
		</>
	);
};

export { MiscControl, LayoutControl };
