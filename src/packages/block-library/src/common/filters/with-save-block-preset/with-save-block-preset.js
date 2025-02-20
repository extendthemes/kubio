import { MenuGroup, MenuItem } from '@wordpress/components';
import { BlockSettingsMenuControls } from '@wordpress/block-editor';
import { createHigherOrderComponent } from '@wordpress/compose';
import { __ } from '@wordpress/i18n';
import { memo, useState } from '@wordpress/element';
import { ProItem, addProTagToItem } from '@kubio/pro';
import { SavePresetModal } from './save-preset-modal';
import { PresetModalContextWrapper } from './save-preset-modal/use-preset-modal-context';
import { getShowInternalFeatures } from '@kubio/utils';

const SaveBlockPreset = memo( ( { onClose, setModalIsVisible } ) => {
	return (
		<>
			<MenuGroup
				className={
					'kubio-block-settings-control kubio-block-settings-save-preset'
				}
			>
				<MenuItem
					tag={ MenuItem }
					onClick={ () => {
						onClose();
						setModalIsVisible( true );
					} }
				>
					{ __( 'Save block preset', 'kubio' ) }
				</MenuItem>
			</MenuGroup>
		</>
	);
} );

const withSaveBlockPreset = createHigherOrderComponent( ( BlockEdit ) => {
	return ( props ) => {
		const [ modalIsVisible, setModalIsVisible ] = useState( false );
		const showInternalFeatures = getShowInternalFeatures( 'cloud' );
		const { clientId, isSelected } = props;
		return (
			<>
				<BlockEdit { ...props } />
				{ showInternalFeatures && isSelected && (
					<BlockSettingsMenuControls>
						{ ( { onClose } ) => (
							<SaveBlockPreset
								onClose={ onClose }
								setModalIsVisible={ setModalIsVisible }
							/>
						) }
					</BlockSettingsMenuControls>
				) }

				{ modalIsVisible && (
					<PresetModalContextWrapper
						onClose={ () => setModalIsVisible( false ) }
						clientId={ clientId }
					>
						<SavePresetModal />
					</PresetModalContextWrapper>
				) }
			</>
		);
	};
} );

export { withSaveBlockPreset };
