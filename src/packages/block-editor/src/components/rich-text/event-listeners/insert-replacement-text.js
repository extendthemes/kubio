
import { store as blockEditorStore } from '../../../store';
// kubio: from the compat module ( core's private APIs, or the 7.2 copies on WP 7.0 )
import { subscribeOwnedListener } from '../../../kubio-compat/rich-text-private';

/**
 * When the browser is about to auto correct, add an undo level so the user can
 * revert the change.
 *
 * @param {Object} props
 */
export default ( props ) => ( element ) => {
	function onInput( event ) {
		if ( event.inputType !== 'insertReplacementText' ) {
			return;
		}

		const { registry } = props.current;
		registry
			.dispatch( blockEditorStore )
			.__unstableMarkLastChangeAsPersistent();
	}

	return subscribeOwnedListener( element, 'beforeinput', onInput );
};
