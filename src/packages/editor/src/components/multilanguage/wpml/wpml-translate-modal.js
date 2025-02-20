import {__} from "@wordpress/i18n";
import {Button, ButtonGroup, Modal} from "@wordpress/components";
import {getBackendData} from "@kubio/utils";
import {useMemo, useState} from "@wordpress/element";
import {useUnloadStoreEntities} from "@kubio/core";



let editInDefaultLanguage = false;
const WpmlTranslateModal = () => {
	const [dummyState,setDummyState] = useState(false);
	const showModal = useMemo(() => {

		if(editInDefaultLanguage) {
			return false;
		}
		const isWpmlActive = getBackendData( 'multilanguage.isWpmlActive' );
		if(!isWpmlActive) {
			return false
		}
		try {
			const params = new URL( location ).searchParams;
			const isTranslateRedirect = params.get( 'isTranslateRedirect' );
			if(isTranslateRedirect) {
				return true;
			}
		} catch(e) {
			return false;
		}

		return false;

	}, [dummyState])



	const onEditInDefaultLanguage = () => {
		editInDefaultLanguage = true
		setDummyState(Math.random());
	}

	if(!showModal || editInDefaultLanguage) {
		return <></>
	}

	return <WpmlTranslateModalContent onEditInDefaultLanguage={onEditInDefaultLanguage}/>
}

const WpmlTranslateModalContent = ({onEditInDefaultLanguage}) => {
	const resetEntities = useUnloadStoreEntities();



	const onGoToTranslationPage = () => {
		resetEntities();
		let baseUrl = getBackendData( 'admin_url' ) + '/admin.php';

		try {
			let newUrlObj = new URL(baseUrl);
			let searchParams = newUrlObj.searchParams;
			searchParams.append('page', 'tm/menu/main.php');
			let newUrl = newUrlObj.toString();
			window.location = newUrl;
		} catch (e) {
			console.error(e);
			window.location = getBackendData( 'admin_url' );
		}

	}
	return <Modal
		className={'kubio-wpml-redirect-modal'}
		title={__('You are trying to to edit a translation', 'kubio')}
		onRequestClose={() => {
		}}
		shouldCloseOnEsc={false}
		shouldCloseOnClickOutside={false}
		isDismissible={false}
	>
		<p>
			<strong>
			{__(
				'You must update the design by editing the page in default language and then update the translations',
				'kubio'
			)}
			</strong>
		</p>
		<p>
			{__(
				'To update the design please use the "Edit page in the default language" button.',
				'kubio'
			)}
		</p>
		<p>
			{__(
				'If you want to translate the content please use the "Translate" button to edit the translated content',
				'kubio'
			)}

		</p>
		<ButtonGroup
			className={'h-template-part-modal__button-group'}
		>

			<Button isLink onClick={onEditInDefaultLanguage}>
				{__('Edit page in the default language', 'kubio')}
			</Button>

			<Button
				isPrimary

				onClick={onGoToTranslationPage}
			>
				{__('Translate')}
			</Button>
		</ButtonGroup>
	</Modal>
}
export {
	WpmlTranslateModal
}
