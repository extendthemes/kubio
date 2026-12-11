import {
	useRefEffect,
} from '@wordpress/compose';
// kubio: from the compat module ( core's private APIs, or the 7.2 copies on WP 7.0 )
import { subscribeDelegatedListener } from '../../../kubio-compat/compose-private';
import { isBlockElementOutsideFields } from '../../../utils/dom';

// kubio: the hover outline shows once the pointer rests on the block ( was a 300ms debounce )
const HOVER_DELAY = 300;

/**
 * Adds `is-hovered` class when the block is hovered and in navigation or
 * outline mode.
 *
 * @param {Object}  options                  Options object.
 * @param {boolean} [options.isEnabled=true] Whether to enable hover detection.
 *
 * @return {Function} Ref callback.
 */
export function useIsHovered( { isEnabled = true } = {} ) {
	return useRefEffect(
		( node ) => {
			if ( ! isEnabled ) {
				return;
			}

			let timeoutId;

			function listener( event ) {
				if ( event.defaultPrevented ) {
					// An inner block handled it: that block is hovered now.
					if ( event.type === 'mouseover' ) {
						clearTimeout( timeoutId );
						node.classList.remove(
							'is-hovered',
							'is-hovered-draggable'
						);
					}
					return;
				}
				event.preventDefault();
				// Moving to another element of this block keeps the outline.
				if (
					event.type === 'mouseout' &&
					node.contains( event.relatedTarget )
				) {
					return;
				}
				const isHovered = event.type === 'mouseover';
				clearTimeout( timeoutId );
				if ( ! isHovered ) {
					// kubio: is-hovered goes at once, it is added after the delay
					node.classList.remove( 'is-hovered' );
					node.classList.remove( 'is-hovered-draggable' );
					return;
				}
				// Over editable content the cursor is a text cursor, not
				// the grab cursor, so no drag would start there. The
				// editability check can force a style recalculation, so it
				// runs once the pointer rests, which also keeps the
				// outline from flashing on blocks it merely passes over.
				// The block's own element is only editable inside an
				// editing host, and a press on it still drags the block.
				const { target } = event;
				// kubio start: is-hovered too once the pointer rests ( HOVER_DELAY, not 100ms )
				timeoutId = setTimeout( () => {
					node.classList.add( 'is-hovered' );
					node.classList.toggle(
						'is-hovered-draggable',
						! target.isContentEditable ||
							isBlockElementOutsideFields( target )
					);
				}, HOVER_DELAY );
				// kubio end
			}

			const unsubscribeOut = subscribeDelegatedListener(
				node,
				'mouseout',
				listener
			);
			const unsubscribeOver = subscribeDelegatedListener(
				node,
				'mouseover',
				listener
			);

			return () => {
				unsubscribeOut();
				unsubscribeOver();

				// Remove classes in case they linger.
				clearTimeout( timeoutId );
				node.classList.remove( 'is-hovered' );
				node.classList.remove( 'is-hovered-draggable' );
			};
		},
		[ isEnabled ]
	);
}
