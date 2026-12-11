import { useThrottle } from '@wordpress/compose';
import { useCallback, useEffect, useRef, useState } from '@wordpress/element';
import GutentagRangeControl from './range-control';

// how long after the last move the slider takes the block's value again
const SETTLE_MS = 400;

/**
 * A slider whose writes are costly ( a whole list rewritten, the block's style rendered ): it moves at once, the value
 * is written at most every 100ms and once more when it stops. While it is dragged it keeps its own value: the block's
 * value comes back late and older ( throttled ), and taking it made the handle jump back. It takes the block's value
 * again a moment after the last move.
 *
 * @param {Object}   props          GutentagRangeControl's
 * @param {number}   props.value    the value
 * @param {Function} props.onChange ( value ) => void
 */
const ThrottledRangeControl = ( { value, onChange, ...props } ) => {
	const [ local, setLocal ] = useState( value );
	const movingUntil = useRef( 0 );

	const onChangeRef = useRef( onChange );
	onChangeRef.current = onChange;
	const write = useThrottle(
		useCallback( ( next ) => onChangeRef.current( next ), [] ),
		100
	);
	useEffect( () => () => write.flush?.(), [ write ] );

	useEffect( () => {
		if ( Date.now() > movingUntil.current ) {
			setLocal( value );
		}
	}, [ value ] );

	return (
		<GutentagRangeControl
			{ ...props }
			value={ local }
			onChange={ ( next ) => {
				movingUntil.current = Date.now() + SETTLE_MS;
				setLocal( next );
				write( next );
			} }
		/>
	);
};

export default ThrottledRangeControl;
