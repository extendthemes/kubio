import { ResetIcon } from '@kubio/icons';
import { Styles } from '@kubio/style-manager';
import { BaseControl, Button } from '@wordpress/components';
import { useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import _ from 'lodash';
import {
	ColorIndicator,
	GradientControlWithPresets,
	KubioPopover,
	PopoverOptionsButton,
	ToggleGroup,
} from '../../components';
import { GutentagColorPickerWithPalette } from '../../components/color/gutentag-color-picker-with-palette';
import { ThumbnailPopover } from '../background-control/parts';
import { picker } from './config';

const { background } = Styles;

const GradientColorPicker = ( props ) => {
	const { label, value, onChange, onReset } = props;
	const backgroundWithDefault = _.merge( {}, background.default, value );
	const backgroundType = _.get( backgroundWithDefault, 'type' );
	const backgroundTypeIs = {
		color: backgroundType === picker.values.COLOR,
		gradient: backgroundType === picker.values.GRADIENT,
	};
	const gradientPath = 'image[0].source.gradient';
	const buttonRef = useRef();

	const updateValue = ( path ) => ( event ) => {
		const newValue = {};
		_.set( newValue, path, event );
		onChange( newValue );
	};

	const onGradientChange = () => {
		const newValue = {};
		_.set( newValue, 'type', 'gradient' );
		_.set( newValue, 'image[0].source.type', 'gradient' );
		onChange( newValue );
	};

	const getValue = ( path ) => {
		return _.get( backgroundWithDefault, path );
	};

	const onChangeBackgroundType = ( event ) => {
		switch ( event ) {
			case picker.values.COLOR:
				updateValue( 'type' )( 'none' );
				break;
			case picker.values.GRADIENT:
				onGradientChange();
				break;
		}
	};

	return (
		<BaseControl className={ 'kubio-color-popover-control' }>
			<div className={ 'kubio-color-popover-labeled' }>
				<div className={ 'kubio-color-popover-label' } title={ label }>
					{ label }
				</div>
				<div className={ 'kubio-color-popover-wrapper' }>
					<Button
						className={ 'kubio-color-popover-button' }
						ref={ buttonRef }
					>
						<ColorIndicator
							value={
								backgroundTypeIs.color
									? getValue( 'color' )
									: getValue( gradientPath )
							}
						/>
					</Button>
					<Button
						isSmall
						icon={ ResetIcon }
						label={ __( 'Reset', 'kubio' ) }
						className={
							'kubio-popover-options-icon kubio-color-indicator-popover-reset-icon'
						}
						onClick={ onReset }
					/>
					{ /* small, as the other color popovers ( 62375: the medium one looked too wide ), one width for both tabs:
					the gradient tab fits it ( its presets row, the bar, type and angle; style.scss ) */ }
					<KubioPopover
						size="small"
						className={ 'kubio-color-popover' }
						buttonRef={ buttonRef }
						anchorRef={ buttonRef }
					>
						<ToggleGroup
							// label={label}
							options={ picker.options }
							value={ backgroundType }
							onChange={ onChangeBackgroundType }
						/>
						{ backgroundTypeIs.color && (
							<GutentagColorPickerWithPalette
								onChange={ updateValue( 'color' ) }
								value={ getValue( 'color' ) }
								onReset={ onReset }
							/>
						) }
						{ /* the gradient as the background's and the text color's: its thumbnail opens the presets ( the
						composed ones too ), its cog the settings ( the colors, the angle ) in their own popup */ }
						{ backgroundTypeIs.gradient && (
							<PopoverOptionsButton
								label={ __( 'Gradient', 'kubio' ) }
								popoverClass={ 'kubio-background-popup' }
								popoverWidth={ 300 }
								beforeOptionsButton={
									<ThumbnailPopover
										label={ __(
											'Pick another gradient',
											'kubio'
										) }
										popoverClass="kubio-gradient-popover"
										style={ {
											backgroundImage:
												getValue( gradientPath ),
										} }
									>
										{ ( close ) => (
											<GradientControlWithPresets
												view="presets"
												value={ getValue(
													gradientPath
												) }
												withComposed
												onChange={ updateValue(
													gradientPath
												) }
												onComposedChange={ updateValue(
													gradientPath
												) }
												onPicked={ close }
											/>
										) }
									</ThumbnailPopover>
								}
								popupContent={
									<div className="kubio-background-popup__body">
										<GradientControlWithPresets
											view="settings"
											value={ getValue( gradientPath ) }
											withComposed
											onChange={ updateValue(
												gradientPath
											) }
											onComposedChange={ updateValue(
												gradientPath
											) }
										/>
									</div>
								}
							/>
						) }
					</KubioPopover>
				</div>
			</div>
		</BaseControl>
	);
};

export { GradientColorPicker };
