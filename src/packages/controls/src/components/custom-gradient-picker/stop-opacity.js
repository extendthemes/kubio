import { Button } from '@wordpress/components';
import { forwardRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { trash } from '@wordpress/icons';
import tinycolor from 'tinycolor2';
import GutentagRangeControl from '../range-control/range-control';

/**
 * A stop of an opacity-only gradient ( a mask: only how opaque each stop is counts ): its opacity, 0 – 100 %, in place
 * of the color picker, and the delete button when the gradient keeps two stops after it. The stop stays black.
 *
 * @param {Object}   props
 * @param {string}   props.color     the stop's color ( its alpha is read )
 * @param {Function} props.onChange  ( { r, g, b, a } ) => void
 * @param {boolean}  props.canDelete whether the stop can be deleted
 * @param {Function} props.onDelete  () => void
 */
const StopOpacity = forwardRef(
	( { color, onChange, canDelete = false, onDelete }, ref ) => {
		const opacity =
			color === undefined
				? 100
				: Math.round( tinycolor( color ).getAlpha() * 100 );
		return (
			<div ref={ ref } className="kubio-gradient-stop-opacity">
				<GutentagRangeControl
					label={ __( 'Opacity', 'kubio' ) }
					value={ opacity }
					min={ 0 }
					max={ 100 }
					allowReset={ false }
					onChange={ ( next ) =>
						onChange( { r: 0, g: 0, b: 0, a: next / 100 } )
					}
				/>
				{ canDelete && (
					<Button
						variant="tertiary"
						size="compact"
						icon={ trash }
						className="kubio-gradient-stop-opacity__delete"
						onClick={ onDelete }
					>
						{ __( 'Delete stop', 'kubio' ) }
					</Button>
				) }
			</div>
		);
	}
);

export default StopOpacity;
