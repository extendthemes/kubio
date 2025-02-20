/**
 * WordPress dependencies
 */
import { Button } from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import { undo as undoIcon } from '@wordpress/icons';
import { displayShortcut } from '@wordpress/keycodes';

export default function UndoButton() {
	const hasUndo = useSelect( ( select ) => select( 'core' ).hasUndo() );
	const { undo } = useDispatch( 'core' );
	const { clearSelectedBlock } = useDispatch( 'core/block-editor' );

	const onRedo = () => {
		clearSelectedBlock();
		undo();
	};

	return (
		<Button
			icon={ undoIcon }
			label={ __( 'Undo', 'kubio' ) }
			shortcut={ displayShortcut.primary( 'z' ) }
			// If there are no undo levels we don't want to actually disable this
			// button, because it will remove focus for keyboard users.
			// See: https://github.com/WordPress/gutenberg/issues/3486
			aria-disabled={ ! hasUndo }
			onClick={ hasUndo ? onRedo : undefined }
		/>
	);
}
