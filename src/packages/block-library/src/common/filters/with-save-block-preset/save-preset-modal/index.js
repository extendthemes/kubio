import { BaseControl, Button, Modal } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { ToggleGroup } from '@kubio/controls';
import { AddModalContent } from './add-modal-content';
import { UpdateModalContent } from './update-modal-content';
import { modalStateOptions } from './utils';
import { usePresetModalContext } from './use-preset-modal-context';

const SavePresetModal = () => {
	const {
		state,
		setState,
		onClose,
		blockNameLabel,
		apiData,
		connectToKubioCloud,
		disconnectFromKubioCloud,
	} = usePresetModalContext();
	const isAdmin = true; //apiData.role === 'admin' ? true : false; // presentational only.

	const onChangeModalType = ( value ) => {
		setState( {
			...state,
			editState: value,
			name: null,
			category: null,
			selectedPreset: null,
			screenshot: null,
			screenshot_preview: null,
		} );
	};

	let modalContentHeader;
	if ( apiData.status !== 'connected' ) {
		modalContentHeader = (
			<Button
				onClick={ connectToKubioCloud }
				variant="primary"
				target="blank"
				className={ 'kubio-save-snippet-popup__connect-button' }
			>
				{ __( 'Connect to Kubio Cloud', 'kubio' ) }
			</Button>
		);
	} else {
		modalContentHeader = (
			<div
				className={
					'kubio-save-snippet-popup__option kubio-save-snippet-popup__option-header'
				}
			>
				<span className={ 'kubio-save-snippet-popup__account' }>
					{ __( 'Hello,', 'kubio' ) + ' ' }
					<em>{ apiData.name }</em>
				</span>
				<Button onClick={ disconnectFromKubioCloud } variant="link">
					{ __( 'Change account', 'kubio' ) }
				</Button>
			</div>
		);
	}
	let modalContentByState;

	switch ( state.editState ) {
		case 'add_new':
			modalContentByState = <AddModalContent />;
			break;
		case 'update':
			modalContentByState = <UpdateModalContent />;
			break;
	}

	return (
		<Modal
			onRequestClose={ onClose }
			className="kubio-save-snippet-popup"
			title={ __( 'Save block preset in Kubio Cloud', 'kubio' ) }
		>
			<div className={ 'kubio-save-snippet-popup__content' }>
				{ modalContentHeader }
				<BaseControl>
					<h2>
						<span>{ __( 'Block:', 'kubio' ) + ' ' }</span>
						<b>{ blockNameLabel }</b>
					</h2>
				</BaseControl>
				{ isAdmin && (
					<ToggleGroup
						value={ state.editState }
						onChange={ onChangeModalType }
						options={ modalStateOptions }
					/>
				) }

				{ modalContentByState }
			</div>
		</Modal>
	);
};

export { SavePresetModal };
