import {
	removeCachedAllMergedAttributes,
	useResetUndoStack,
	useUnloadStoreEntities,
} from '@kubio/core';
import { useSetGlobalSessionProp } from '@kubio/editor-data';
import { Button, ButtonGroup, Modal } from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { useCallback, useEffect, useState } from '@wordpress/element';
import { doAction } from '@wordpress/hooks';
import { __, sprintf } from '@wordpress/i18n';
import { noop } from 'lodash';
import { STORE_NAME } from '../../../../store/constants';
import { useAIData } from '@kubio/ai';

const excludedPostTypes = [ 'attachment', 'kubio_changeset' ];

const ChangeEntityModal = ( {
	onComplete = noop,
	closeModal = noop,
	entityName = __( 'other', 'kubio' ),
	changeEntityText,
	ModalComponent = Modal,
	modalProps = {},
	changeReadyState = true,
	changePage = true,
} ) => {
	const resetEntities = useUnloadStoreEntities();
	const resetUndoStack = useResetUndoStack();
	const setReady = useSetGlobalSessionProp( 'ready' );

	const [ isSaving, setIsSaving ] = useState( false );

	const { hasDirtyEntities, entitiesToSave } = useSelect( ( select ) => {
		const { __experimentalGetDirtyEntityRecords: getDirtyEntityRecords } =
			select( 'core' );

		const hasContentDirtyEntities =
			getDirtyEntityRecords().filter( ( { kind, name } ) => {
				return (
					kind === 'postType' && ! excludedPostTypes.includes( name )
				);
			} ).length > 0;

		const dirtyEntitiesIds = getDirtyEntityRecords();

		return {
			hasDirtyEntities: hasContentDirtyEntities,
			entitiesToSave: dirtyEntitiesIds,
		};
	} );

	const { saveEditedEntityRecord } = useDispatch( 'core' );

	const saveEntities = () => {
		const promises = entitiesToSave.map( ( { kind, name, key } ) =>
			saveEditedEntityRecord( kind, name, key )
		);

		return Promise.all( promises );
	};

	const { setIsNavigationPanelOpened, setPage } = useDispatch( STORE_NAME );
	const [ , updateAIData ] = useAIData();

	const changeEntity = useCallback( () => {
		setIsNavigationPanelOpened( false );

		if ( changeReadyState ) {
			setReady( false );
			if ( changePage ) {
				setPage( null );
			}
		}
		const { requestIdleCallback } = window;
		requestIdleCallback( () => {
			resetEntities();
			resetUndoStack();
			removeCachedAllMergedAttributes();
			// reset page context when changing the entity
			updateAIData( null );
			requestIdleCallback( onComplete );
		} );

		doAction( 'kubio.editor.page-changed' );
	}, [
		setIsNavigationPanelOpened,
		changeReadyState,
		setPage,
		setReady,
		resetEntities,
		resetUndoStack,
		updateAIData,
		onComplete,
	] );

	//check for changed entities or directly switch
	useEffect( () => {
		if ( ! hasDirtyEntities ) {
			changeEntity();
		}
	}, [ changeEntity, hasDirtyEntities ] );

	const onSave = () => {
		setIsSaving( true );
		saveEntities().then( () => {
			changeEntity();
			setIsSaving( false );
		} );
	};

	const onDiscard = () => {
		changeEntity();
	};
	let finalChangeEntityText;
	if ( ! changeEntityText ) {
		finalChangeEntityText = sprintf(
			// translators: %s: page name
			__(
				'You are being redirected to <strong>%s</strong> page.',
				'kubio'
			),
			entityName
		);
	} else {
		finalChangeEntityText = changeEntityText;
	}

	return (
		<>
			{ hasDirtyEntities && (
				<ModalComponent
					title={ __( 'You have unsaved changes', 'kubio' ) }
					onRequestClose={ closeModal }
					{ ...modalProps }
				>
					<p>
						<span
							dangerouslySetInnerHTML={ {
								__html: finalChangeEntityText,
							} }
						/>
						<br />
						{ __(
							'Would you like to save these changes or discard them?',
							'kubio'
						) }
					</p>
					<ButtonGroup
						className={ 'h-template-part-modal__button-group' }
					>
						<Button isLink onClick={ onDiscard }>
							{ __( 'Discard changes', 'kubio' ) }
						</Button>
						<Button
							isPrimary
							onClick={ onSave }
							isBusy={ isSaving }
							disabled={ isSaving }
						>
							{ __( 'Save changes', 'kubio' ) }
						</Button>
					</ButtonGroup>
				</ModalComponent>
			) }
		</>
	);
};

export { ChangeEntityModal };
