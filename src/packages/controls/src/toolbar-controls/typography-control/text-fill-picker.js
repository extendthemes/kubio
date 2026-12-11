import { ResetIcon } from '@kubio/icons';
import { BaseControl, Button } from '@wordpress/components';
import classnames from 'classnames';
import { __, _x } from '@wordpress/i18n';
import {
	FocalPointMediaPicker,
	GradientControlWithPresets,
	GutentagColorPickerWithPalette,
	InlineLabeledControl,
	PopoverOptionsButton,
	ToggleGroup,
} from '../../components';
import {
	MediaThumbnail,
	ThumbnailPopover,
} from '../../style-controls/background-control/parts';
import { DEFAULT_TEXT_GRADIENT } from './gradient-text';
import { ComposedGradientControl } from '../../style-controls/background-control/composed-gradient-control';

const MODES = [
	// translators: text fill option: a solid ( single ) colour, as opposed to a gradient
	{
		value: 'solid',
		label: _x( 'Solid', 'a solid colour, not a gradient', 'kubio' ),
	},
	{ value: 'gradient', label: __( 'Gradient', 'kubio' ) },
	{ value: 'image', label: __( 'Image', 'kubio' ) },
];

/**
 * The text's gradient as the background's ( the Composed / Simple presets, a composed gradient's settings ): the whole
 * text keeps the gradient's source ( a composed one with its pattern, so its settings edit it ); a selection keeps only
 * the gradient ( an inline style ), so a composed one is written as it is.
 *
 * @param {Object}   props
 * @param {Object}   props.fill     useGradientText / inlineTextFill
 * @param {string}   props.view     'presets' or 'settings'
 * @param {Function} props.onPicked a preset picked ( closes the presets )
 */
const TextGradient = ( { fill, view, onPicked } ) => {
	if ( fill.setGradientSource ) {
		return (
			<ComposedGradientControl
				view={ view }
				source={ fill.source }
				onPicked={ onPicked }
				onChange={ fill.setGradientSource }
			/>
		);
	}
	return (
		<GradientControlWithPresets
			view={ view }
			value={ fill.gradient }
			withComposed
			onChange={ fill.setGradient }
			onComposedChange={ fill.setGradient }
			onPicked={ onPicked }
		/>
	);
};

/**
 * What the text color button or swatch shows: the gradient, the image or the color.
 *
 * @param {Object|null} fill               useGradientText / inlineTextFill, null for a color only
 * @param {string}      color              the solid color
 * @param {Function}    parseVariableColor the color scheme's parser
 * @return {Object|undefined} a style
 */
export const textFillIndicatorStyle = ( fill, color, parseVariableColor ) => {
	if ( fill?.mode === 'gradient' ) {
		return { backgroundImage: parseVariableColor( fill.gradient ) };
	}
	if ( fill?.mode === 'image' ) {
		return {
			backgroundImage: `url("${ fill.image.url }")`,
			backgroundSize: 'cover',
		};
	}
	return color ? { backgroundColor: parseVariableColor( color ) } : undefined;
};

/**
 * The text color's choices, the same in the toolbar and in the panel: Solid ( the color picker ), Gradient ( the
 * gradient presets and the custom gradient ) or Image, drawn through the letters. Without a fill ( a block that can't
 * have it ) only the color picker.
 *
 * @param {Object}      props
 * @param {Object|null} props.fill          useGradientText / inlineTextFill
 * @param {string}      props.color         the solid color
 * @param {Function}    props.onColorChange ( color ) => void
 * @param {Function}    props.onLiveChange  ( color ) => void, while dragging in the picker
 * @param {Function}    props.onReset       the reset, on the label line above the switch ( the toolbar's )
 */
export const TextFillPicker = ( {
	fill,
	color,
	onColorChange,
	onLiveChange,
	onReset = null,
} ) => {
	const mode = fill?.mode || 'solid';
	const modes = MODES;
	const onModeChange = ( nextMode ) => {
		if ( nextMode === 'gradient' ) {
			fill.setGradient( fill.gradient || DEFAULT_TEXT_GRADIENT );
		} else if ( nextMode === 'image' ) {
			fill.setImage();
		} else {
			fill.setSolid();
		}
	};
	return (
		<>
			{ /* the label and its reset on one line, the switch under it on the whole width, as the background type */ }
			{ !! fill && (
				<div
					className={ classnames(
						'kubio-typography-toolbar-color__header',
						{ 'is-unlabeled': ! onReset }
					) }
				>
					<ToggleGroup
						label={
							onReset ? __( 'Text color', 'kubio' ) : undefined
						}
						allowReset={ !! onReset }
						resetOnLabel
						onReset={ onReset || undefined }
						className="kubio-typography-toolbar-color__mode"
						value={ mode }
						onChange={ onModeChange }
						options={ modes }
					/>
				</div>
			) }
			{ /* no switch ( a block that can't have a fill ): the same label and reset */ }
			{ ! fill && !! onReset && (
				<BaseControl className="kubio-streched-radio-group__container kubio-control kubio-typography-toolbar-color__header">
					<div className="d-flex justify-content-between align-items-center">
						<BaseControl.VisualLabel>
							{ __( 'Text color', 'kubio' ) }
						</BaseControl.VisualLabel>
						<Button
							isSmall
							icon={ ResetIcon }
							label={ __( 'Reset', 'kubio' ) }
							className="kubio-popover-options-icon kubio-color-indicator-popover-reset-icon kubio-border-control-button"
							onClick={ onReset }
						/>
					</div>
				</BaseControl>
			) }
			{ /* the gradient and the image as the background control's: a thumbnail for the main action ( the presets,
			the media library ), the settings under it */ }
			{ /* the gradient as the background's: its thumbnail opens the presets, its cog the settings ( the colors, the
			angle, a composed one's ) in their own popup */ }
			{ mode === 'gradient' && (
				<PopoverOptionsButton
					label={ __( 'Gradient', 'kubio' ) }
					popoverClass={ 'kubio-background-popup' }
					popoverWidth={ 300 }
					beforeOptionsButton={
						<ThumbnailPopover
							label={ __( 'Pick another gradient', 'kubio' ) }
							popoverClass="kubio-gradient-popover"
							style={ {
								backgroundImage: fill.gradient,
							} }
						>
							{ ( close ) => (
								<TextGradient
									fill={ fill }
									view="presets"
									onPicked={ close }
								/>
							) }
						</ThumbnailPopover>
					}
					popupContent={
						<div className="kubio-background-popup__body">
							<TextGradient fill={ fill } view="settings" />
						</div>
					}
				/>
			) }
			{ mode === 'image' && (
				<>
					<InlineLabeledControl
						className="kubio-popover-options-button kubio-background-compact-row"
						label={ __( 'Image', 'kubio' ) }
					>
						<MediaThumbnail
							type="image"
							url={ fill.image.url }
							label={ __( 'Change the image', 'kubio' ) }
							onSelect={ ( media ) =>
								fill.setImage( {
									url: media.url,
									focalPoint: fill.image.focalPoint,
								} )
							}
						/>
					</InlineLabeledControl>
					{ /* the focal point; the thumbnail changes the image */ }
					<FocalPointMediaPicker
						types={ [ 'image' ] }
						url={ fill.image.url }
						focalPoint={ fill.image.focalPoint }
						onChange={ fill.setImage }
						showButton={ false }
					/>
				</>
			) }
			{ mode === 'solid' && (
				<GutentagColorPickerWithPalette
					value={ color }
					onChange={ onColorChange }
					onLiveChange={ onLiveChange }
				/>
			) }
			{ /* the whole text's gradient or image is the block's background, drawn through the letters */ }
			{ mode !== 'solid' && ! fill.inline && (
				<p className="kubio-typography-toolbar-color__notice">
					{ __( "Uses the block's background options.", 'kubio' ) }
				</p>
			) }
		</>
	);
};
