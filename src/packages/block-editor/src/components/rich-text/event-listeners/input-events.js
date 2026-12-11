
// kubio: from the compat module ( core's private APIs, or the 7.2 copies on WP 7.0 )
import { subscribeOwnedListener } from '../../../kubio-compat/rich-text-private';

export default ( props ) => ( element ) => {
	const { inputEvents } = props.current;
	function onInput( event ) {
		for ( const keyboardShortcut of inputEvents ) {
			keyboardShortcut( event );
		}
	}

	return subscribeOwnedListener( element, 'input', onInput );
};
