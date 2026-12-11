import { useGlobalDataColors } from '@kubio/global-data';
import { BaseControl, Button } from '@wordpress/components';
import { useEffect, useState, forwardRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { isString, noop } from 'lodash';
import { FoldSection } from '../fold-section';
import GutentagColorPalette from './gutentag-color-palette';
import GutentagColorPicker from './gutentag-color-picker';
import isEqual from 'react-fast-compare';
import tinycolor from 'tinycolor2';
import { useEvent } from '@wordpress/compose';

const GutentagColorPickerWithPalette = forwardRef(
	(
		{
			showPalette = true,
			value,
			defaultValue = null,
			onChange,
			alpha,
			returnRawValue = false,
			onLiveChange = noop,
			hasButton = false,
			onReset = noop,
			onButtonClick = onReset,
			buttonIcon,
			buttonText,
			// the button's tooltip ( with the palette: a small icon button on the color scheme's row )
			buttonLabel,
		},
		ref
	) => {
		const [ currentColor, setCurrentColor ] = useState(
			defaultValue || value
		);

		const setColor = useEvent( ( nextValue ) => {
			setCurrentColor( nextValue );
			onChange( nextValue );
		} );

		const updateLiveColor = useEvent( ( nextValue ) => {
			setCurrentColor( nextValue );
			onLiveChange( nextValue );
		} );

		// a color of its own: its rgb is none of the color scheme's colors or shades ( the opacity aside ), and it is not a
		// token ( a background token's var ). The folded section's tag shows it, in hex
		const {
			parseVariableColor,
			getColorVariableFromValue,
			computedColorToVariable,
		} = useGlobalDataColors();

		// a scheme color picked keeps the opacity set ( the slider ): rgba(var(--kubio-color-N),<the opacity>); a token
		// ( a background token, a whole color ) as it is
		const setPaletteColor = ( nextValue ) => {
			const opacity =
				alpha === false
					? 1
					: tinycolor(
							parseVariableColor( currentColor )
					  ).getAlpha();
			if (
				! isString( nextValue ) ||
				! nextValue ||
				opacity === 1 ||
				( nextValue.indexOf( 'var(' ) !== -1 &&
					! /var\(--kubio-color-/.test( nextValue ) )
			) {
				setColor( nextValue );
				return;
			}
			const next = tinycolor( parseVariableColor( nextValue ) ).setAlpha(
				opacity
			);
			setColor(
				returnRawValue
					? next.toRgbString()
					: computedColorToVariable( next.toRgbString() )
			);
		};
		let customColor = null;
		if (
			isString( currentColor ) &&
			!! currentColor &&
			( currentColor.indexOf( 'var(' ) === -1 ||
				/var\(--kubio-color-/.test( currentColor ) )
		) {
			const resolved = tinycolor( parseVariableColor( currentColor ) );
			if (
				resolved.isValid() &&
				! getColorVariableFromValue( resolved.toRgbString() )
			) {
				customColor = resolved.toHexString();
			}
		}
		const [ customOpen, setCustomOpen ] = useState( false );

		useEffect( () => {
			setCurrentColor( ( prevColor ) => {
				if ( value !== undefined && ! isEqual( value, prevColor ) ) {
					return value;
				}

				return prevColor;
			} );
		}, [ value ] );

		const pickerProps = {
			value: currentColor,
			onChange: setColor,
			onLiveChange: updateLiveColor,
			alpha,
			hasButton,
			onButtonClick,
			returnRawValue,
			buttonIcon,
			buttonText,
		};

		return (
			<div
				ref={ ref }
				className="kubio-control kubio-color-picker-with-palette"
			>
				<div className="h-dummy-focus-control">
					<BaseControl>
						<button></button>
						<BaseControl />
					</BaseControl>
				</div>
				{ showPalette ? (
					<>
						{ /* the button ( e.g. a gradient stop's remove ) before the color scheme, not inside the custom color
						fold, where it was out of sight ( user, 62503 ) */ }
						{ hasButton && (
							<Button
								className="kubio-color-picker-with-palette__button"
								size="small"
								icon={ buttonIcon }
								label={ buttonLabel }
								showTooltip={ !! buttonLabel }
								onClick={ onButtonClick }
							/>
						) }
						<GutentagColorPalette
							onChange={ setPaletteColor }
							value={ currentColor }
							returnRawValue={ returnRawValue }
						/>
						{ /* the opacity out of the fold: for any color, a scheme one too */ }
						<GutentagColorPicker
							{ ...pickerProps }
							label={ null }
							hasButton={ false }
							parts="opacity"
						/>
						{ /* the custom color folds under the palette, as the background popups' sections */ }
						<FoldSection
							className="kubio-color-picker-custom-fold"
							title={ __( 'Custom color', 'kubio' ) }
							summary={
								customColor && (
									<>
										<span
											className="kubio-color-picker-custom-fold__swatch"
											style={ {
												background: customColor,
											} }
										/>
										{ /* hex, the opacity is the slider's */ }
										{ customColor }
									</>
								)
							}
							opened={ customOpen }
							onToggle={ setCustomOpen }
						>
							<GutentagColorPicker
								{ ...pickerProps }
								label={ null }
								hasButton={ false }
								parts="picker"
							/>
						</FoldSection>
					</>
				) : (
					<GutentagColorPicker
						{ ...pickerProps }
						label={ __( 'Custom color', 'kubio' ) }
					/>
				) }
			</div>
		);
	}
);

export { GutentagColorPickerWithPalette };
