import { useGlobalDataColors } from '@kubio/global-data';
import { DeleteItemIcon } from '@kubio/icons';
import {
	BaseControl,
	Button,
	Flex,
	FlexBlock,
	FlexItem,
	Tooltip,
} from '@wordpress/components';
import { useEffect, useMemo, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import classnames from 'classnames';
import { noop } from 'lodash';
import { AlphaPicker, ChromePicker } from 'react-color';
import tinycolor from 'tinycolor2';
import { InputNumber } from '../range-control/styled-components/input-number';
import { ColorIndicator } from './color-indicator-popover';
import isEqual from 'react-fast-compare';
import { useEvent } from '@wordpress/compose';

const CustomAlphaPicker = ( { color, onChange, onChangeComplete } ) => {
	return (
		<Flex align={ 'center' } gap={ 0 }>
			<FlexBlock>
				<AlphaPicker
					height={ '8px' }
					width={ '100%' }
					color={ color }
					onChange={ onChange }
					onChangeComplete={ onChangeComplete }
				/>
			</FlexBlock>
			<FlexItem>
				<InputNumber
					className="components-range-control__number"
					inputMode="decimal"
					min={ 0 }
					max={ 1 }
					step={ 0.01 }
					value={ tinycolor( color ).getAlpha() }
					onChange={ ( nextValue ) => {
						onChangeComplete( {
							rgb: tinycolor( color )
								.setAlpha( nextValue )
								.toRgb(),
						} );
					} }
				/>
			</FlexItem>
		</Flex>
	);
};

const normalizeNextColor = ( nextColor, alpha, forcedAlpha = false ) => {
	if ( nextColor === '' ) {
		return '';
	}

	nextColor = tinycolor( nextColor?.rgb || nextColor );

	if ( ! nextColor.isValid() ) {
		return null;
	}

	if ( forcedAlpha !== false ) {
		nextColor.setAlpha( forcedAlpha );
	}

	return alpha && nextColor.getAlpha() < 1
		? nextColor.toRgbString()
		: nextColor.toHexString();
};

const GutentagColorPicker = ( {
	value,
	onChange,
	onLiveChange,
	label = __( 'Color', 'kubio' ),
	alpha = true,
	returnRawValue = false,
	hasButton = true,
	onButtonClick = noop,
	buttonIcon = DeleteItemIcon,
	buttonText = null,
	// what it shows: 'all', 'picker' ( the color field and the reset, no opacity ) or 'opacity' ( the opacity only ).
	// The palette popover keeps the picker in its Custom color fold and the opacity out of it, for any color ( a scheme
	// color too: rgba(var(--kubio-color-N),alpha) )
	parts = 'all',
} ) => {
	const { parseVariableColor, computedColorToVariable } =
		useGlobalDataColors();

	//if the value we sent to tinyColor is null it will crash the component
	if ( value === null || value === undefined ) {
		value = '';
	}
	const colorValue = parseVariableColor( value );
	const [ currentColor, setCurrentColor ] = useState( colorValue );

	const currentColorTinyColor = useMemo(
		() => tinycolor( currentColor ),
		[ currentColor ]
	);

	useEffect( () => {
		setCurrentColor( ( prevColor ) => {
			const nextValue = normalizeNextColor(
				parseVariableColor( value ),
				alpha
			);

			if ( nextValue && ! isEqual( nextValue, prevColor ) ) {
				return nextValue;
			}

			return prevColor;
		} );
	}, [ alpha, parseVariableColor, value ] );

	const onColorChange = ( nextColor, keepOldAlpha = false ) => {
		setCurrentColor( ( prevColor ) => {
			const nextNormalizedColor = normalizeNextColor(
				nextColor,
				alpha,
				keepOldAlpha ? currentColorTinyColor.getAlpha() : false
			);

			if ( nextNormalizedColor === null ) {
				return prevColor;
			}

			if ( ! isEqual( nextNormalizedColor, prevColor ) ) {
				onLiveChange( nextNormalizedColor );
				return nextNormalizedColor;
			}

			return prevColor;
		} );
	};

	const onColorComplete = ( nextColor, keepOldAlpha = false ) => {
		nextColor = normalizeNextColor(
			nextColor,
			alpha,
			keepOldAlpha ? currentColorTinyColor.getAlpha() : false
		);

		if ( nextColor === null ) {
			return;
		}

		const finalColor = returnRawValue
			? nextColor
			: computedColorToVariable( nextColor );

		onColorChange( finalColor );
		onChange( finalColor );
	};

	const showPicker = parts !== 'opacity';
	const showAlpha = alpha && parts !== 'picker';
	const showReset = hasButton && parts !== 'opacity';
	const showOpacityRow = showAlpha || showReset;

	// the color field has no opacity of its own: a color picked in it keeps the current one ( the slider sets it )
	const onChangeEvent = useEvent( ( nextValue ) =>
		onColorChange( nextValue, alpha )
	);

	const onChangeCompleteEvent = useEvent( ( nextValue ) =>
		onColorComplete( nextValue, alpha )
	);

	if ( ! showPicker && ! showOpacityRow ) {
		return null;
	}

	const containerClassName = classnames(
		'kubio-color-picker-control',
		'kubio-control',
		{
			'kubio-color-picker-control__has_button': hasButton,
			[ `kubio-color-picker-control--${ parts }` ]: parts !== 'all',
		}
	);

	const classNames = [
		'kubio-popover-options-icon ',
		'kubio-color-popover-additional-button',
	];
	if ( buttonText === null ) {
		classNames.push( 'is-small' );
	}

	return (
		<>
			{ /* eslint-disable-next-line @wordpress/no-base-control-with-label-without-id */ }
			<BaseControl label={ label } className={ containerClassName }>
				{ showPicker && (
					<ChromePicker
						color={ currentColorTinyColor.toHexString() }
						disableAlpha={ true }
						onChange={ onChangeEvent }
						onChangeComplete={ onChangeCompleteEvent }
						styles={ {
							default: {
								picker: {
									boxShadow: 'none',
									border: 'none',
									width: '100%',
									fontFamily: 'inherit',
								},
							},
						} }
					/>
				) }

				{ showOpacityRow && (
					<Flex align={ 'center' } justify={ 'center' }>
						{ showAlpha && (
							<>
								<FlexItem
									className={ 'kubio-preview-indicator' }
								>
									<ColorIndicator
										value={ currentColorTinyColor.toRgbString() }
									/>
								</FlexItem>

								<FlexBlock>
									<CustomAlphaPicker
										color={ currentColor }
										onChange={ ( nextValue ) =>
											onColorChange( nextValue, false )
										}
										onChangeComplete={ ( nextValue ) =>
											onColorComplete( nextValue, false )
										}
									/>
								</FlexBlock>
							</>
						) }
						{ showReset && (
							<Tooltip
								text={ __( 'Reset', 'kubio' ) }
								placement="top-end"
							>
								<FlexItem>
									<Button
										className={ classNames }
										icon={ buttonIcon }
										text={ buttonText }
										onClick={ onButtonClick }
									/>
								</FlexItem>
							</Tooltip>
						) }
					</Flex>
				) }
			</BaseControl>
		</>
	);
};

export default GutentagColorPicker;
