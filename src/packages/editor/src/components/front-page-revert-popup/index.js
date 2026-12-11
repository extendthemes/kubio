import { getBackendData, sleep } from '@kubio/utils';
import apiFetch from '@wordpress/api-fetch';
import { useEffect, useState, createPortal } from '@wordpress/element';
import { useSelect, useDispatch, select as rootSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import { Modal, Button } from '@wordpress/components';
import { applyFilters } from '@wordpress/hooks';
const showNotice = getBackendData( 'showFrontPageRevertNotice' );
let popupClosedGlobally = false;

const FrontPageRevertNotice = () => {
	const [ noticeWasClosed, setNoticeWasClosed ] = useState( false );

	const { isFrontPage } = useSelect( ( select ) => {
		const { getIsFrontPage } = select( 'kubio/edit-site' ) || {};

		return {
			isFrontPage: getIsFrontPage?.(),
		};
	}, [] );

	const onClose = () => {
		setNoticeWasClosed( true );
		popupClosedGlobally = true;
	};
	const frontPageRevertEnabled = applyFilters(
		'kubio.frontPageRevertEnabled',
		true
	);
	if (
		! frontPageRevertEnabled ||
		! showNotice ||
		noticeWasClosed ||
		! isFrontPage ||
		popupClosedGlobally
	) {
		return <></>;
	}

	return <FrontPageRevertNoticeInner onClose={ onClose } />;
};

const frontPageRevertBackupData = getBackendData( 'frontPageRevertBackupData' );
const backupHasBlogFrontPage =
	frontPageRevertBackupData?.showOnFront === 'posts';
const nonce = getBackendData( 'frontPageRevertNoticeNonce' );
let userChoseAction = false;

//Show all the time the notice hide with css for cases where generating is needed first.
const FrontPageRevertNoticeInner = ( { onClose } ) => {
	const [ html, setHtml ] = useState( '' );
	const [ showDiscardModal, setShowDiscardModal ] = useState( false );
	const onInitHtml = async () => {
		const htmlResult = await getHtml();
		if ( ! htmlResult ) {
			return;
		}
		setHtml( htmlResult );
	};
	useEffect( () => {
		onInitHtml();
	}, [] );

	const { onClickInContainer, onDiscardHomePage, onKeepHomePage } =
		useOnNoticeActions( {
			onClose,
			setShowDiscardModal,
		} );

	//if the user saves any changes it means he wants to keep the homepage
	useEffect( () => {
		const saveButton = document.querySelector(
			'.edit-site-save-button__button'
		);
		if ( saveButton ) {
			saveButton.addEventListener( 'click', onKeepHomePage );
		}

		return () => {
			const currentSaveButton = document.querySelector(
				'.edit-site-save-button__button'
			);
			if ( currentSaveButton ) {
				currentSaveButton.removeEventListener(
					'click',
					onKeepHomePage
				);
			}
		};
	}, [] );
	return (
		<>
			{ createPortal(
				// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- delegates the clicks from the buttons inside the server HTML
				<div
					className="kubio-front-page-revert-popup__container"
					dangerouslySetInnerHTML={ { __html: html } }
					onClick={ onClickInContainer }
				></div>,
				document.body
			) }
			{ showDiscardModal && (
				<RevertModal
					onClose={ () => setShowDiscardModal( false ) }
					onSuccess={ onDiscardHomePage }
				/>
			) }
		</>
	);
};

const RevertModal = ( { onClose, onSuccess } ) => {
	let confirmationMessage;
	if ( backupHasBlogFrontPage ) {
		confirmationMessage = __(
			'Your previous home page was showing the most recent blog posts. Are you sure you want to restore your previous home page?',
			'kubio'
		);
	} else {
		confirmationMessage = __(
			'Are you sure you want to restore your previous home page?',
			'kubio'
		);
	}

	const onClickedRestore = () => {
		onSuccess();
		onClose();
	};

	return (
		<Modal
			title={ __( 'Confirm home page restore', 'kubio' ) }
			onRequestClose={ onClose }
			shouldCloseOnEsc={ false }
			shouldCloseOnClickOutside={ false }
			className="kubio-front-page-revert-notice__modal"
		>
			<p>{ confirmationMessage }</p>
			<div>
				<div className="kubio-front-page-revert-notice__modal__footer">
					<Button isLink onClick={ onClose }>
						{ __( 'Cancel', 'kubio' ) }
					</Button>
					<Button
						isDestructive
						isPrimary
						onClick={ onClickedRestore }
					>
						{ __( 'Restore home page', 'kubio' ) }
					</Button>
				</div>
			</div>
		</Modal>
	);
};

const useOnNoticeActions = ( { onClose, setShowDiscardModal } ) => {
	const { onSaveChanges } = useOnDiscardChanges();

	const onKeepHomePage = async () => {
		if ( userChoseAction ) {
			return;
		}
		userChoseAction = true;
		onClose();

		window.wp.ajax.send( 'kubio_front_page_revert_action', {
			data: {
				_wpnonce: nonce,
			},
		} );
	};
	const onShowLoader = () => {
		document.body.classList.remove( 'kubio-iframe-holder--show' );
		document.body.classList.add( 'kubio-iframe-holder--hide' );
	};
	const onRedirectToNewHomePage = async () => {
		await sleep( 300 );
		await onSaveChanges();
		await sleep( 300 );
		const editorUrl = getBackendData( 'kubioEditorURL' );
		window.location.href = editorUrl;
	};

	const onShowDiscardModal = () => {
		setShowDiscardModal( true );
	};
	const onDiscardHomePage = async () => {
		if ( userChoseAction ) {
			return;
		}
		onShowLoader();
		userChoseAction = true;
		onClose();
		window.wp.ajax
			.send( 'kubio_restore_front_page', {
				data: {
					_wpnonce: nonce,
				},
			} )
			.done( () => {
				onRedirectToNewHomePage();
			} )
			.fail( () => {
				//	console.log( result );
			} );
	};
	const onClickInContainer = ( e ) => {
		const target = e.target;
		const clickedKeepHomePage = target.closest(
			'.kubio-front-page-revert-notice__footer__keep, .kubio-front-page-revert-notice__header__close'
		);
		const clickedDiscard = target.closest(
			'.kubio-front-page-revert-notice__footer__restore'
		);
		if ( clickedKeepHomePage ) {
			onKeepHomePage();
		}
		if ( clickedDiscard ) {
			onShowDiscardModal();
		}
	};

	return {
		onClickInContainer,
		onDiscardHomePage,
		onKeepHomePage,
	};
};
const useOnDiscardChanges = () => {
	const { getDirtyEntityRecords } = useSelect( ( select ) => {
		const { __experimentalGetDirtyEntityRecords: getDirtyRecords } =
			select( 'core' );

		const dirtyEntitiesIds = getDirtyRecords();

		return {
			entitiesToSave: dirtyEntitiesIds,
			getDirtyEntityRecords: getDirtyRecords,
		};
	} );
	//const resetEntities = useUnloadStoreEntities();
	const { saveEditedEntityRecord } = useDispatch( 'core' );
	const saveDirtyEntities = async ( dirtyRecords ) => {
		// Remove site object and decouple into its edited pieces.
		const dirtyRecordsWithoutSite = dirtyRecords.filter(
			( record ) => ! ( record.kind === 'root' && record.name === 'site' )
		);

		const siteEdits = rootSelect( 'core' ).getEntityRecordEdits(
			'root',
			'site'
		);

		const siteEditsAsEntities = [];
		for ( const property in siteEdits ) {
			siteEditsAsEntities.push( {
				kind: 'root',
				name: 'site',
				property,
			} );
		}
		const dirtyRecordsWithSiteItems = [
			...dirtyRecordsWithoutSite,
			...siteEditsAsEntities,
		];
		for ( let i = 0; i < dirtyRecordsWithSiteItems.length; i++ ) {
			const item = dirtyRecordsWithSiteItems[ i ];
			const { kind, name, key } = item;
			await saveEditedEntityRecord( kind, name, key );
		}
	};
	const onSaveChanges = async () => {
		const entitiesToSave = getDirtyEntityRecords();
		const hasEntitiesToSave = entitiesToSave?.length > 0;

		if ( hasEntitiesToSave ) {
			await saveDirtyEntities( entitiesToSave );
			await sleep( 1000 );
		}
	};
	return {
		onSaveChanges,
	};
};

let isPending = false;
let htmlResult = null;
const getHtml = async () => {
	if ( htmlResult ) {
		return htmlResult;
	}
	if ( isPending ) {
		return;
	}
	isPending = true;
	try {
		const result = await apiFetch( {
			path: '/kubio/v1/get-kubio-front-page-revert-notice-editor-html',
			method: 'GET',
		} );
		htmlResult = result;
		return result;
	} catch ( e ) {
		// eslint-disable-next-line no-console
		console.error( e );
	} finally {
		isPending = false;
	}
};

export { FrontPageRevertNotice };
