/**
 * External dependencies
 */
/**
 * Internal dependencies
 */
import {
	Icon,
	// eslint-disable-next-line @wordpress/no-unsafe-wp-apis
	__experimentalNumberControl as NumberControl,
} from '@wordpress/components';
/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
import { get, omit } from 'lodash';
import { ToggleGroup } from '../toggle-group/toggle-group';
import {
	DEFAULT_LINEAR_GRADIENT_ANGLE,
	HORIZONTAL_GRADIENT_ORIENTATION,
} from './constants';
import CustomGradientBar from './custom-gradient-bar';
import { serializeGradient } from './serializer';
import { useGradientParser } from './utils';
import { GradientPointsOpacityControl } from './gradient-points-opacity-control';
import classnames from 'classnames';

// the angle: an angle icon and a number ( degrees ), no dial
const angleIcon = (
	<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
		<path
			fill="none"
			stroke="currentColor"
			strokeWidth="1.5"
			strokeLinecap="round"
			d="M5 17h14M5 17 15.5 4.5M10.5 17a5.5 5.5 0 0 0-1.6-3.9"
		/>
	</svg>
);

const GradientAnglePicker = ( { gradientAST, hasGradient, onChange } ) => {
	const angle = get(
		gradientAST,
		[ 'orientation', 'value' ],
		DEFAULT_LINEAR_GRADIENT_ANGLE
	);
	const onAngleChange = ( next ) => {
		const newAngle = parseFloat( next );
		if ( Number.isNaN( newAngle ) ) {
			return;
		}
		onChange(
			serializeGradient( {
				...gradientAST,
				orientation: {
					type: 'angular',
					value: newAngle,
				},
			} )
		);
	};
	return (
		<NumberControl
			className="kubio-gradient-angle-input"
			label={ __( 'Angle', 'kubio' ) }
			hideLabelFromVision
			min={ 0 }
			max={ 360 }
			step={ 1 }
			value={ hasGradient ? angle : '' }
			onChange={ onAngleChange }
			prefix={
				<span className="kubio-gradient-angle-input__icon">
					<Icon icon={ angleIcon } size={ 18 } />
				</span>
			}
			__next40pxDefaultSize={ false }
		/>
	);
};

// the type: linear / radial, a group of two like the other segmented controls ( the names in the tooltips )
// plain shapes ( no svg gradients, which would need ids ): bars fading for linear, rings for radial
const linearIcon = (
	<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
		<rect x="5" y="6" width="3" height="12" rx="1" fill="currentColor" />
		<rect
			x="8.5"
			y="6"
			width="3"
			height="12"
			rx="1"
			fill="currentColor"
			opacity="0.65"
		/>
		<rect
			x="12"
			y="6"
			width="3"
			height="12"
			rx="1"
			fill="currentColor"
			opacity="0.4"
		/>
		<rect
			x="15.5"
			y="6"
			width="3"
			height="12"
			rx="1"
			fill="currentColor"
			opacity="0.18"
		/>
	</svg>
);

const radialIcon = (
	<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
		<circle cx="12" cy="12" r="7" fill="currentColor" opacity="0.18" />
		<circle cx="12" cy="12" r="4.5" fill="currentColor" opacity="0.45" />
		<circle cx="12" cy="12" r="2" fill="currentColor" />
	</svg>
);

const GRADIENT_TYPES = [
	{
		value: 'linear-gradient',
		label: __( 'Linear gradient', 'kubio' ),
		tooltip: __( 'Linear gradient', 'kubio' ),
		icon: linearIcon,
	},
	{
		value: 'radial-gradient',
		label: __( 'Radial gradient', 'kubio' ),
		tooltip: __( 'Radial gradient', 'kubio' ),
		icon: radialIcon,
	},
];

const GradientTypePicker = ( { gradientAST, onChange } ) => {
	const { type } = gradientAST;

	const onTypeChange = ( next ) => {
		if ( next === 'radial-gradient' ) {
			onChange(
				serializeGradient( {
					...omit( gradientAST, [ 'orientation' ] ),
					type: 'radial-gradient',
				} )
			);
			return;
		}
		onChange(
			serializeGradient( {
				...gradientAST,
				...( gradientAST.orientation
					? {}
					: { orientation: HORIZONTAL_GRADIENT_ORIENTATION } ),
				type: 'linear-gradient',
			} )
		);
	};

	return (
		<ToggleGroup
			className="kubio-gradient-type-toggle"
			value={ type }
			options={ GRADIENT_TYPES }
			onChange={ onTypeChange }
		/>
	);
};

export default function CustomGradientPicker( {
	value,
	onChange: onValueChange,
	alpha = true,
	showExternalOpacityControl = false,
	// a mask's gradient: the stops have an opacity only ( no color picker ), the bar over a checkerboard
	opacityOnly = false,
} ) {
	const { getGradientParsed } = useGradientParser();
	const { gradientAST, hasGradient } = getGradientParsed( value );
	const { type } = gradientAST;

	const onChange = ( nextValue ) => {
		onValueChange( nextValue );
	};

	return (
		<div
			className={ classnames(
				'components-custom-gradient-picker',
				'kubio-control'
			) }
		>
			<CustomGradientBar
				value={ value }
				onChange={ onChange }
				alpha={ alpha }
				opacityOnly={ opacityOnly }
			/>
			{ /* one line: the type ( a group of two ) and, for a linear gradient, the angle */ }
			<div className="components-custom-gradient-picker__ui-line kubio-gradient-type-angle">
				<GradientTypePicker
					gradientAST={ gradientAST }
					hasGradient={ hasGradient }
					onChange={ onChange }
				/>
				{ type === 'linear-gradient' && (
					<GradientAnglePicker
						gradientAST={ gradientAST }
						hasGradient={ hasGradient }
						onChange={ onChange }
					/>
				) }
			</div>
			{ showExternalOpacityControl && (
				<GradientPointsOpacityControl
					gradientAST={ gradientAST }
					onChange={ onChange }
				/>
			) }
		</div>
	);
}
