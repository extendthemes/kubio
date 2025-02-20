import { BlockSettingsMenuControls } from '@wordpress/block-editor';
import { MenuGroup, MenuItem } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { saveCustomBlock } from '../components/section-options/save-custom-section';

const SaveCustomSection = ( { dataHelper } ) => {
	const MenuItems = ( { onClose } ) => {
		const onSave = ( e ) => {
			e.preventDefault();
			e.stopPropagation();
			saveCustomBlock( dataHelper );
			onClose();
		};

		return (
			<MenuGroup className={ 'kubio-block-settings-control' }>
				<MenuItem onClick={ onSave }>
					{ __( 'Save as custom section', 'kubio' ) }
				</MenuItem>
			</MenuGroup>
		);
	};

	return (
		<BlockSettingsMenuControls>
			{ ( { onClose } ) => <MenuItems onClose={ onClose } /> }
		</BlockSettingsMenuControls>
	);
};

export { SaveCustomSection };
