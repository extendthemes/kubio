import { __ } from '@wordpress/i18n';
import { Button, Modal } from '@wordpress/components';
import { getBackendData } from '@kubio/utils';
import { useMemo, useState } from '@wordpress/element';
import { useUnloadStoreEntities } from '@kubio/core';

let editInDefaultLanguage = false;
const WpmlTranslateModal = () => {
	const [ dummyState, setDummyState ] = useState( false );
	const showModal = useMemo( () => {
		if ( editInDefaultLanguage ) {
			return false;
		}
		const isWpmlActive = getBackendData( 'multilanguage.isWpmlActive' );
		if ( ! isWpmlActive ) {
			return false;
		}
		try {
			const params = new URL( window.location ).searchParams;
			const isTranslateRedirect = params.get( 'isTranslateRedirect' );
			if ( isTranslateRedirect ) {
				return true;
			}
		} catch ( e ) {
			return false;
		}

		return false;
	}, [ dummyState ] );

	const onEditInDefaultLanguage = () => {
		editInDefaultLanguage = true;
		// eslint-disable-next-line no-restricted-syntax -- a random value that forces a re-render, not an id
		setDummyState( Math.random() );
	};

	if ( ! showModal || editInDefaultLanguage ) {
		return <></>;
	}

	return (
		<WpmlTranslateModalContent
			onEditInDefaultLanguage={ onEditInDefaultLanguage }
		/>
	);
};

const WpmlTranslateModalContent = ( { onEditInDefaultLanguage } ) => {
	const resetEntities = useUnloadStoreEntities();

	const onGoToTranslationPage = () => {
		resetEntities();
		const baseUrl = getBackendData( 'admin_url' ) + '/admin.php';

		try {
			const newUrlObj = new URL( baseUrl );
			const searchParams = newUrlObj.searchParams;
			searchParams.append( 'page', 'tm/menu/main.php' );
			const newUrl = newUrlObj.toString();
			window.location = newUrl;
		} catch ( e ) {
			// eslint-disable-next-line no-console
			console.error( e );
			window.location = getBackendData( 'admin_url' );
		}
	};
	return (
		<Modal
			className={ 'kubio-wpml-redirect-modal' }
			title={ __( 'You are trying to edit a translation', 'kubio' ) }
			onRequestClose={ () => {} }
			shouldCloseOnEsc={ false }
			shouldCloseOnClickOutside={ false }
			isDismissible={ false }
		>
			<p>
				<strong>
					{ __(
						'You must update the design by editing the page in default language and then update the translations',
						'kubio'
					) }
				</strong>
			</p>
			<p>
				{ __(
					'To update the design please use the "Edit page in the default language" button.',
					'kubio'
				) }
			</p>
			<p>
				{ __(
					'If you want to translate the content please use the "Translate" button to edit the translated content',
					'kubio'
				) }
			</p>
			<div className={ 'h-template-part-modal__button-group' }>
				<Button isLink onClick={ onEditInDefaultLanguage }>
					{ __( 'Edit page in the default language', 'kubio' ) }
				</Button>

				<Button isPrimary onClick={ onGoToTranslationPage }>
					{
						// translators: translate into another language: the AI toolbar action on the selected text, and the WPML button for the page
						__( 'Translate', 'kubio' )
					}
				</Button>
			</div>
		</Modal>
	);
};
export { WpmlTranslateModal };
