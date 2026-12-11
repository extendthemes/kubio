/**
 * External dependencies
 */
import { noop } from 'lodash';
import { useEvent } from '@wordpress/compose';
import { useEffect } from '@wordpress/element';

/**
 * Internal dependencies
 */
import UnitControl from './unit-control';
import { getAllValue, isValuesMixed, isValuesDefined } from './utils';
import ThrottledRangeControl from '../range-control/throttled-range-control';

// the slider's range by unit ( typing goes past it ): padding / margin, and the radius ( 50% is a circle )
const SLIDER_MAX = { px: 200, '%': 50, em: 10, rem: 10, vh: 100, vw: 100 };
const RADIUS_SLIDER_MAX = { px: 100, '%': 50, em: 10, rem: 10 };
const SLIDER_STEP = { em: 0.1, rem: 0.1 };

export default function AllInputControl( {
	onChange = noop,
	onFocus = noop,
	onHoverOn = noop,
	onHoverOff = noop,
	values,
	isRadius = false,
	...props
} ) {
	const allValue = getAllValue( values, props?.units );
	const hasValues = isValuesDefined( values );
	const isMixed = hasValues && isValuesMixed( values );

	const handleOnFocus = ( event ) => {
		onFocus( event, { side: 'all' } );
	};

	const handleOnChange = ( next ) => {
		onChange( {
			top: next,
			bottom: next,
			left: next,
			right: next,
		} );
	};

	// In case we switch from mixed values to equal values, we spread the top value to all sides ( when isMixed changes;
	// the values read through useEvent, the current ones )
	const spreadTopValue = useEvent( () => handleOnChange( values?.top ) );
	useEffect( () => {
		if ( ! isMixed ) {
			return;
		}

		spreadTopValue();
	}, [ isMixed, spreadTopValue ] );

	const handleOnHoverOn = () => {
		onHoverOn( {
			top: true,
			bottom: true,
			left: true,
			right: true,
		} );
	};

	const handleOnHoverOff = () => {
		onHoverOff( {
			top: false,
			bottom: false,
			left: false,
			right: false,
		} );
	};

	// the sides linked: one value, a slider before its input ( as the other spacing controls ); negative for a margin
	const unit = allValue?.unit || 'px';
	const sliderMax =
		( isRadius ? RADIUS_SLIDER_MAX : SLIDER_MAX )[ unit ] ?? 100;
	const sliderMin = ( props?.min ?? 0 ) < 0 ? -sliderMax : 0;
	const sliderValue = parseFloat( allValue?.value );

	return (
		<div className="kubio-box-control-all">
			<ThrottledRangeControl
				value={ Number.isNaN( sliderValue ) ? 0 : sliderValue }
				min={ sliderMin }
				max={ sliderMax }
				step={ SLIDER_STEP[ unit ] ?? 1 }
				capMin={ false }
				capMax={ false }
				withInputField={ false }
				allowReset={ false }
				onChange={ ( next ) => handleOnChange( { value: next, unit } ) }
			/>
			<UnitControl
				{ ...props }
				isOnly
				value={ allValue }
				onChange={ handleOnChange }
				onFocus={ handleOnFocus }
				onHoverOn={ handleOnHoverOn }
				onHoverOff={ handleOnHoverOff }
			/>
		</div>
	);
}
