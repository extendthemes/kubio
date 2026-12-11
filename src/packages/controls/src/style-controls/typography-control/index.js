import { useGlobalDataFonts } from '@kubio/global-data';
import { Flex, FlexBlock } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import _, { isString, set } from 'lodash';
import {
	ColorIndicatorPopover,
	FontPicker,
	GutentagSelectControl,
	RangeWithUnitControl,
} from '../../components';
import { WithInheritedTypography } from '../../hocs/with-inherited-typography';
import {
	decorationOptions,
	sizeOptions,
	sizeUnitsOptions,
	styleOptions,
	transformOptions,
	weightOptions,
	wrapOptions,
} from './config';

import { withColibriPath } from '@kubio/core';
import { types } from '@kubio/style-manager';
import { useCallback, useMemo } from '@wordpress/element';

const stringValueToObject = ( value ) => {
	if ( isString( value ) ) {
		const number = parseFloat( value ) || null;
		const unit = value.replace( number, '' );
		return { value: number, unit };
	}

	return value;
};

const TypographyControl = ( props ) => {
	const { getFontWeights } = useGlobalDataFonts();
	let {
		onChange = _.noop,
		onReset = _.noop,
		value: currentValue,
		readValue,
		withFamily = true,
		withWeight = true,
		withColor = false,
		withSize = true,
		withTransform = true,
		withStyle = true,
		withDecoration = true,
		// where lines break: shown in Advanced only (typography-advanced)
		withWrap = false,
		withLineHeight = true,
		withLetterSpacing = true,
		hideReset = false,
		allowFontReset = true,
	} = props;

	readValue = readValue || currentValue;
	readValue = _.merge( {}, types.props.typography.default, readValue );

	const onPropChange = useCallback(
		( path ) => ( newValue ) => {
			const changes = set( {}, path, newValue );
			onChange( changes );
		},
		[ onChange ]
	);

	const onResetValue = useCallback(
		( path ) => () => {
			onReset( path );
		},
		[ onReset ]
	);

	const getValue = useCallback(
		( path ) => {
			return _.get( readValue, path );
		},
		[ readValue ]
	);

	const getData = useCallback(
		( path, fallback = '' ) => {
			return {
				value: getValue( path, fallback ),
				onChange: onPropChange( path ),
				onReset: onResetValue( path ),
			};
		},
		[ getValue, onPropChange, onResetValue ]
	);

	const fontWeightProps = getData( 'weight' );
	fontWeightProps.value = parseInt( fontWeightProps.value );

	const fontSizeProps = useMemo( () => {
		const s = getData( 'size' );
		return {
			...s,
			value: stringValueToObject( s.value ),
		};
	}, [ getData ] );

	const currentWeights = getFontWeights( getValue( 'family' ) );

	const currentWeightsOptions = weightOptions.filter(
		( { value } ) => currentWeights.indexOf( value ) !== -1
	);

	const familyData = getData( 'family' );
	const onFamilyChange = ( newValue ) => {
		familyData.onChange( newValue );

		const currentWeight = parseInt( fontWeightProps.value );
		const currentWeightsValues = getFontWeights( newValue );

		const checkIfWeightExists = currentWeightsValues.find( ( weight ) => {
			return weight === currentWeight;
		} );

		if ( ! checkIfWeightExists ) {
			const closestWeight = findClosestAvailableFontWeight(
				currentWeightsValues,
				currentWeight
			);
			onPropChange( 'weight' )( closestWeight );
		}
	};

	return (
		<>
			{ withFamily && (
				<Flex className="kubio-font-family-container">
					<FlexBlock>
						<span className={ 'kubio-font-family-label' }>
							{ __( 'Font family', 'kubio' ) }
						</span>
					</FlexBlock>
					<FlexBlock className="kubio-font-family-container__select">
						<FontPicker
							{ ...familyData }
							onChange={ onFamilyChange }
							allowReset={ allowFontReset }
						/>
					</FlexBlock>
				</Flex>
			) }

			{ withWeight && (
				<GutentagSelectControl
					label={ __( 'Weight', 'kubio' ) }
					className={ 'kubio-select-control-container' }
					{ ...fontWeightProps }
					options={ currentWeightsOptions }
				/>
			) }

			{ withColor && (
				<ColorIndicatorPopover
					showReset={ ! hideReset }
					label={ __( 'Color', 'kubio' ) }
					alpha={ true }
					{ ...getData( 'color' ) }
				/>
			) }

			{ withSize && (
				<RangeWithUnitControl
					{ ...fontSizeProps }
					label={ __( 'Size', 'kubio' ) }
					{ ...sizeOptions }
					allowReset={ ! hideReset }
				/>
			) }

			{ withTransform && (
				<GutentagSelectControl
					label={ __( 'Transform', 'kubio' ) }
					className={ 'kubio-select-control-container' }
					{ ...getData( 'transform' ) }
					options={ transformOptions }
				/>
			) }

			{ withStyle && (
				<GutentagSelectControl
					label={ __( 'Style', 'kubio' ) }
					className={ 'kubio-select-control-container' }
					{ ...getData( 'style' ) }
					options={ styleOptions }
				/>
			) }

			{ withDecoration && (
				<GutentagSelectControl
					label={ __( 'Decoration', 'kubio' ) }
					className={ 'kubio-select-control-container' }
					{ ...getData( 'decoration' ) }
					options={ decorationOptions }
				/>
			) }

			{ withWrap && (
				<GutentagSelectControl
					label={ __( 'Text wrap', 'kubio' ) }
					className={ 'kubio-select-control-container' }
					{ ...getData( 'wrap' ) }
					options={ wrapOptions }
				/>
			) }

			{ withLineHeight && (
				<RangeWithUnitControl
					label={ __( 'Line height', 'kubio' ) }
					{ ...getData( 'lineHeight' ) }
					units={ [ '' ] }
					defaultUnit={ '' }
					min={ 0 }
					max={ 10 }
					step={ 0.1 }
					allowReset={ ! hideReset }
				/>
			) }

			{ withLetterSpacing && (
				<RangeWithUnitControl
					label={ __( 'Letter spacing', 'kubio' ) }
					{ ...getData( 'letterSpacing' ) }
					units={ sizeUnitsOptions }
					min={ 0 }
					max={ 10 }
					// no value of its own: the field says so ( CSS letter-spacing: normal )
					emptyPlaceholder={ __( 'Normal', 'kubio' ) }
					allowReset={ ! hideReset }
				/>
			) }
		</>
	);
};
const findClosestAvailableFontWeight = ( weights, currentWeight ) => {
	return weights.reduce( ( a, b ) => {
		return Math.abs( b - currentWeight ) < Math.abs( a - currentWeight )
			? b
			: a;
	} );
};
const TypographyControlWithInherit =
	WithInheritedTypography( TypographyControl );

export const TypographyControlWithPath = withColibriPath(
	TypographyControlWithInherit
);

export default TypographyControlWithInherit;
