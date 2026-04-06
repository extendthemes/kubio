import { SaveModal } from './save-modal';
import { useState } from '@wordpress/element';
import { Button } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { EditorHeaderToolbarSlotFill } from '../../../components/header/toolbar-slotfill';

const Save = () => {
	const [ showModal, setShowModal ] = useState( false );

	const onClose = () => {
		setShowModal( false );
	};
	return (
		<>
			<EditorHeaderToolbarSlotFill.Fill>
				<Button
					className="guest-ai-generated-sites-editor__save-button"
					isPrimary
					onClick={ () => setShowModal( true ) }
				>
					{ __( 'Save Generated AI Site', 'kubio' ) }
				</Button>
			</EditorHeaderToolbarSlotFill.Fill>

			{ showModal && <SaveModal onClose={ onClose } /> }
		</>
	);
};

export { Save };
