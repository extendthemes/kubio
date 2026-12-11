import { __ } from '@wordpress/i18n';
import { find } from 'lodash';
import {
	FoldSection,
	GutentagSelectControl,
	RangeWithUnitControl,
} from '../../components';
import { BG_LENGTH_MAX, BG_LENGTH_UNITS, ImageProperties } from './constants';

const labelOf = ( options, value ) => find( options, { value } )?.label;

// the folded section's summary: the setting that changes the image most, its size ( "Cover" )
const positionAndSizeSummary = ( position, size ) =>
	labelOf( ImageProperties.size, size ) ||
	labelOf( ImageProperties.position, position );

const SIDE_LABELS = {
	position: { x: __( 'Left', 'kubio' ), y: __( 'Top', 'kubio' ) },
	size: { x: __( 'Width', 'kubio' ), y: __( 'Height', 'kubio' ) },
};

// a custom position's or size's two sides, right under its row ( no cog, no other level )
const CustomSides = ( { kind, values, onChange, onReset } ) =>
	[ 'x', 'y' ].map( ( side ) => (
		<RangeWithUnitControl
			key={ side }
			label={ SIDE_LABELS[ kind ][ side ] }
			value={ values[ side ] }
			onChange={ ( next ) => onChange( side, next ) }
			onReset={ () => onReset( side ) }
			units={ BG_LENGTH_UNITS }
			max={ BG_LENGTH_MAX }
		/>
	) );

/**
 * An image's ( or a layer's ) Position, Attachment, Repeat and Size, folded in place: the main image's settings and a
 * layer's. Custom shows its sliders under its row. Each field: { value, onChange, onReset }; the position and the
 * size add `custom` ( { x, y } as the sliders take them ), `onCustomChange( side, value )` and `onCustomReset( side )`.
 *
 * @param {Object} props
 * @param {Object} props.position   the position: a preset's name or custom
 * @param {Object} props.attachment scroll or fixed
 * @param {Object} props.repeat     the repeat
 * @param {Object} props.size       the size: a preset's name or custom
 * @param {string} props.name       the section's key in its FoldGroup
 */
const PositionAndSize = ( {
	position,
	attachment,
	repeat,
	size,
	name = 'position-and-size',
} ) => (
	<FoldSection
		name={ name }
		title={ __( 'Position and size', 'kubio' ) }
		summary={ positionAndSizeSummary( position.value, size.value ) }
		className="kubio-background-position-and-size"
	>
		<GutentagSelectControl
			label={
				// translators: where something is placed: the background image inside the element ( CSS background-position ), the slider dots, a box shadow outside or inside the element
				__( 'Position', 'kubio' )
			}
			value={ position.value }
			options={ ImageProperties.position }
			onChange={ position.onChange }
			allowReset
			onReset={ position.onReset }
		/>
		{ position.value === 'custom' && (
			<CustomSides
				kind="position"
				values={ position.custom }
				onChange={ position.onCustomChange }
				onReset={ position.onCustomReset }
			/>
		) }
		<GutentagSelectControl
			label={
				// translators: CSS background-attachment: whether the background image scrolls with the page or stays fixed
				__( 'Attachment', 'kubio' )
			}
			value={ attachment.value }
			options={ ImageProperties.attachment }
			onChange={ attachment.onChange }
			allowReset
			onReset={ attachment.onReset }
		/>
		<GutentagSelectControl
			label={ __( 'Repeat', 'kubio' ) }
			value={ repeat.value }
			options={ ImageProperties.repeat }
			onChange={ repeat.onChange }
			allowReset
			onReset={ repeat.onReset }
		/>
		<GutentagSelectControl
			label={ __( 'Size', 'kubio' ) }
			value={ size.value }
			options={ ImageProperties.size }
			onChange={ size.onChange }
			allowReset
			onReset={ size.onReset }
		/>
		{ size.value === 'custom' && (
			<CustomSides
				kind="size"
				values={ size.custom }
				onChange={ size.onCustomChange }
				onReset={ size.onCustomReset }
			/>
		) }
	</FoldSection>
);

export { PositionAndSize, positionAndSizeSummary };
