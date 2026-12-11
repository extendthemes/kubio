import { Button, Flex } from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import { redo as redoIcon, undo as undoIcon } from '@wordpress/icons';
import { displayShortcut } from '@wordpress/keycodes';

function UndoButton() {
	const hasUndo = useSelect( ( select ) => select( 'core' ).hasUndo() );
	const { undo } = useDispatch( 'core' );
	const { clearSelectedBlock } = useDispatch( 'core/block-editor' );

	const onRedo = () => {
		clearSelectedBlock();
		undo();
	};

	return (
		<Button
			className="kubio-navigation-button"
			icon={ undoIcon }
			label={ __( 'Undo', 'kubio' ) }
			shortcut={ displayShortcut.primary( 'z' ) }
			aria-disabled={ ! hasUndo }
			disabled={ ! hasUndo }
			onClick={ hasUndo ? onRedo : undefined }
		/>
	);
}

function RedoButton() {
	const hasRedo = useSelect( ( select ) => select( 'core' ).hasRedo() );
	const { clearSelectedBlock } = useDispatch( 'core/block-editor' );
	const { redo } = useDispatch( 'core' );

	const onRedo = () => {
		clearSelectedBlock();
		redo();
	};

	return (
		<Button
			className="kubio-navigation-button"
			icon={ redoIcon }
			label={ __( 'Redo', 'kubio' ) }
			shortcut={ displayShortcut.primaryShift( 'z' ) }
			aria-disabled={ ! hasRedo }
			disabled={ ! hasRedo }
			onClick={ hasRedo ? onRedo : undefined }
		/>
	);
}

export const NavigationUndoRedo = () => {
	return (
		<Flex
			gap={ 0 }
			className="edit-site-navigation-undo-redo"
			justify="center"
		>
			<UndoButton />
			<RedoButton />
		</Flex>
	);
};
