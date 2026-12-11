import { reactRender, useKubioNotices } from '@kubio/core';
import { transformBlockToTemplate } from '@kubio/utils';
import { store as blockEditorStore } from '@wordpress/block-editor';
import {
	Button,
	Modal,
	// eslint-disable-next-line @wordpress/no-unsafe-wp-apis
	__experimentalInputControl as InputControl,
	// eslint-disable-next-line @wordpress/no-unsafe-wp-apis
	__experimentalSpacer as Spacer,
} from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { sprintf, __ } from '@wordpress/i18n';
import { useState } from '@wordpress/element';

const BlockModal = ( { dataHelper } ) => {
	const { saveEntityRecord } = useDispatch( 'core' );
	const clientId = dataHelper.clientId;
	const selector = ( select ) => {
		const { getBlock } = select( blockEditorStore );
		const block = getBlock( clientId );
		return {
			block,
		};
	};
	const { block } = useSelect( selector, [ clientId ] );

	const { createErrorNotice, createSuccessNotice } = useKubioNotices();
	const [ addNewName, setaddNewName ] = useState( '' );
	const [ displayModal, setDisplayModal ] = useState( true );
	const [ isSubmitting, setIsSubmitting ] = useState( false );

	const onNewRecord = async ( kind, entity ) => {
		setIsSubmitting( true );

		const serializedBlock = transformBlockToTemplate( block );
		const newRecordData = {
			title: addNewName,
			status: 'publish',
			content: JSON.stringify( serializedBlock ),
		};

		let newRecordObject = false;

		try {
			newRecordObject = await saveEntityRecord(
				kind,
				entity,
				newRecordData
			);

			createSuccessNotice(
				sprintf(
					// translators: %s - the name of the item that was saved ( a block preset, a page )
					__( '%s saved successfully!', 'kubio' ),
					addNewName
				)
			);
		} catch ( e ) {
			createErrorNotice(
				sprintf(
					//translators: %s - the name of the item that was not saved ( a block preset, a page )
					__( 'An error occurred. %s was not saved', 'kubio' ),
					addNewName
				)
			);
		}

		if ( newRecordObject ) {
			setDisplayModal( false );
			document.querySelector( '#new-section-modal' )?.remove();
		}
	};

	return (
		<>
			{ displayModal && (
				<>
					<Modal
						title={ __( 'Save as custom section', 'kubio' ) }
						onRequestClose={ () => {
							setDisplayModal( false );
						} }
						className="block-editor-block-new-entity-modal new-section-modal"
						shouldCloseOnEsc={ ! isSubmitting }
						shouldCloseOnClickOutside={ ! isSubmitting }
						isDismissible={ ! isSubmitting }
					>
						<div className={ 'popover__content' }>
							<InputControl
								value={ addNewName }
								onChange={ ( value ) => setaddNewName( value ) }
								label={ __( 'Name', 'kubio' ) }
								// eslint-disable-next-line jsx-a11y/no-autofocus
								autoFocus={ true }
								onKeyPress={ ( event ) => {
									if ( event.key === 'Enter' ) {
										onNewRecord(
											'postType',
											'kubio_section'
										);
									}
								} }
							/>
							<Spacer margin={ 3 } />
							<Button
								isPrimary
								isBusy={ isSubmitting }
								disabled={ addNewName !== '' ? false : true }
								onClick={ () => {
									onNewRecord( 'postType', 'kubio_section' );
								} }
								className={ 'add-button' }
							>
								{ __( 'Save section', 'kubio' ) }
							</Button>
							<Spacer margin={ 6 } />
						</div>
					</Modal>
				</>
			) }
		</>
	);
};

const startSync = ( dataHelper ) => {
	const container = document.createElement( 'div' );
	container.setAttribute( 'id', 'new-section-modal' );
	reactRender( <BlockModal dataHelper={ dataHelper } />, container );
};

const saveCustomBlock = async ( dataHelper ) => {
	startSync( dataHelper );
};

export { saveCustomBlock };
