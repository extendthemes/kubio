import { isKeyboardEvent } from '@wordpress/keycodes';

// kubio: from the compat module ( core's private APIs, or the 7.2 copies on WP 7.0 )
import { subscribeOwnedListener } from '../../../kubio-compat/rich-text-private';

/**
 * Hook to prevent default behaviors for key combinations otherwise handled
 * internally by RichText.
 */
export default () => ( node ) => {
	function onKeydown( event ) {
		if (
			isKeyboardEvent.primary( event, 'z' ) ||
			isKeyboardEvent.primary( event, 'y' ) ||
			isKeyboardEvent.primaryShift( event, 'z' )
		) {
			event.preventDefault();
		}
	}
	return subscribeOwnedListener( node, 'keydown', onKeydown, true );
};
