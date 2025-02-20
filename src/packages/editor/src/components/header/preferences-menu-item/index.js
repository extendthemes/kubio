import { MenuItem, Modal } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { useState } from '@wordpress/element';
import { PreferencesTabs } from './preferences-tabs';

export const PreferencesMenuItem = () => {
	const [ showPreferencesModal, setShowPreferencesModal ] = useState( false );

	return (
		<>
			<MenuItem
				onClick={ () => {
					setShowPreferencesModal( true );
				} }
			>
				{ __( 'Preferences', 'kubio' ) }
			</MenuItem>

			{ showPreferencesModal && (
				<Modal
					shouldCloseOnClickOutside={ false }
					shouldCloseOnEsc={ false }
					isDismissible={ true }
					title={ __( 'Preferences', 'kubio' ) }
					className="interface-preferences-modal"
					onRequestClose={ () => {
						setShowPreferencesModal( false );
					} }
				>
					<PreferencesTabs />
				</Modal>
			) }
		</>
	);
};
