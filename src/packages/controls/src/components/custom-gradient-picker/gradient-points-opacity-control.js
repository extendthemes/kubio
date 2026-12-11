import { BaseControl, Button, Tooltip } from '@wordpress/components';
import { useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import { link, linkOff } from '@wordpress/icons';
import _ from 'lodash';
import tinycolor from 'tinycolor2';
import ThrottledRangeControl from '../range-control/throttled-range-control';
import { serializeGradient } from './serializer';
import { getMarkerPoints } from './utils';

const percentOf = ( opacity ) => Math.round( opacity * 100 );

/**
 * The gradient's opacity ( the overlay's gradient ), as the border's sides: linked, one slider in % for every stop;
 * unlinked ( the link button ), a slider per stop. It opens unlinked when the stops differ; linking
 * them again gives every stop the first one's opacity. The sliders write at most every 100ms while dragging
  ( ThrottledRangeControl ).
 *
 * @param {Object}   props
 * @param {Object}   props.gradientAST the parsed gradient
 * @param {Function} props.onChange    ( gradient ) => void
 * @param {number}   props.resetValue  the opacity the reset gives every stop, 0 – 1
 */
const GradientPointsOpacityControl = ( {
	gradientAST,
	onChange,
	resetValue = 0.7,
} ) => {
	const markerPoints = getMarkerPoints( gradientAST );
	const opacities = markerPoints.map( ( point ) =>
		tinycolor( point.color ).getAlpha()
	);
	const mixed =
		opacities.length > 1 &&
		opacities.some( ( opacity ) => opacity !== opacities[ 0 ] );
	const [ isLinked, setIsLinked ] = useState( ! mixed );

	// the stops' opacities ( 0 – 1 each ), the colors kept
	const setOpacities = ( next ) => {
		onChange(
			serializeGradient( {
				...gradientAST,
				colorStops: gradientAST.colorStops.map( ( stop, index ) => {
					const color = tinycolor( markerPoints[ index ]?.color );
					return {
						...stop,
						type: 'rgba',
						value: [ color._r, color._g, color._b, next[ index ] ],
					};
				} ),
			} )
		);
	};
	const setAll = ( opacity ) =>
		setOpacities( opacities.map( () => _.clamp( opacity, 0, 1 ) ) );
	const setOne = ( index, opacity ) =>
		setOpacities(
			opacities.map( ( current, i ) =>
				i === index ? _.clamp( opacity, 0, 1 ) : current
			)
		);

	const toggleLinked = () => {
		if ( ! isLinked && mixed ) {
			setAll( opacities[ 0 ] );
		}
		setIsLinked( ! isLinked );
	};

	return (
		<BaseControl className="components-custom-gradient-picker__external-opacity-container kubio-control">
			<div className="components-custom-gradient-picker__opacity-header">
				<BaseControl.VisualLabel>
					{ __( 'Opacity', 'kubio' ) }
				</BaseControl.VisualLabel>
				<Tooltip
					text={
						isLinked
							? __( 'Set each stop', 'kubio' )
							: __( 'Same for every stop', 'kubio' )
					}
				>
					<span>
						<Button
							isSmall
							icon={ isLinked ? link : linkOff }
							onClick={ toggleLinked }
							className={
								isLinked
									? 'kubio-popover-options-icon kubio-color-indicator-popover-reset-icon kubio-linked-button'
									: 'kubio-popover-options-icon kubio-color-indicator-popover-reset-icon kubio-link-button'
							}
						/>
					</span>
				</Tooltip>
			</div>
			{ isLinked ? (
				<ThrottledRangeControl
					value={ percentOf( opacities[ 0 ] ?? 1 ) }
					min={ 0 }
					max={ 100 }
					step={ 1 }
					capMax={ true }
					onChange={ ( percent ) => setAll( percent / 100 ) }
					onReset={ () => setAll( resetValue ) }
				/>
			) : (
				opacities.map( ( opacity, index ) => (
					<ThrottledRangeControl
						key={ index }
						label={ sprintf(
							// translators: %d: the gradient stop number, starting from 1
							__( 'Stop %d', 'kubio' ),
							index + 1
						) }
						value={ percentOf( opacity ) }
						min={ 0 }
						max={ 100 }
						step={ 1 }
						capMax={ true }
						onChange={ ( percent ) =>
							setOne( index, percent / 100 )
						}
						onReset={ () => setOne( index, resetValue ) }
					/>
				) )
			) }
		</BaseControl>
	);
};

export { GradientPointsOpacityControl };
