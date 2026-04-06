import {
	Modal,
	Button,
	CheckboxControl,
	BaseControl,
} from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';
import { InlineLabeledControl, ToggleControl } from '@kubio/controls';
import { useEffect } from '@wordpress/element';
import _ from 'lodash';
import { generateSiteStructure } from '@kubio/ai';
import { useState } from '@wordpress/element';
import {
	PluginListControl,
	getInitialPluginsList,
	onDisablePluginInstallForUncheckedItems,
} from './plugin-list-control';
import { FrontPageContentToggle } from './front-page-content-toggle';
import { PageListControl } from './page-list-control';
import { sleep } from '@kubio/utils';
import { applyFilters } from '@wordpress/hooks';

const UserPreferencesModal = ( {
	siteContext,
	onFinish,
	onApplySettingWithoutGenerating,
	onCancel,
	importDesignIndex,
	theme,
	sectionsBlocks,
} ) => {
	const [ generateFrontPage, setGenerateFrontPage ] = useState( true );
	const [ pagesList, setPagesList ] = useState( [] );
	const [ pagesLoaded, setPagesLoaded ] = useState( false );
	const [ isBusy, setIsBusy ] = useState( false );

	const [ pluginsList, setPluginsList ] = useState(
		getInitialPluginsList( sectionsBlocks )
	);
	const autoContinue = applyFilters(
		'kubio.guestAiGeneration.userPreferencesAutoContinue',
		false
	);
	const onFinishWithData = async () => {
		setIsBusy( true );
		if ( ! generateFrontPage ) {
			//give time for the busy to show
			await sleep( 100 );
		}
		const pageNamesToGenerate = pagesList
			.filter( ( item ) => item.checked )
			.map( ( item ) => item.label );

		const pluginsNamesToActivate = pluginsList
			.filter( ( item ) => item.checked )
			.map( ( item ) => item.value );

		const data = {
			generateFrontPage,
			pageNamesToGenerate,
			pluginsNamesToActivate,
		};

		onDisablePluginInstallForUncheckedItems( pluginsList );

		if ( generateFrontPage ) {
			onFinish( data );
		} else {
			onApplySettingWithoutGenerating( data );
		}
	};
	const onLoadPages = async () => {
		try {
			const additionalPages = await generateSiteStructure( {
				siteContext: _.omit( siteContext, 'otherPages' ),
				theme,
				importDesignIndex,
			} );
			const newPageList = additionalPages.map( ( label ) => {
				return {
					label,
					checked: true,
				};
			} );
			setPagesList( newPageList );
		} catch ( e ) {
			console.error( e );
		} finally {
			setPagesLoaded( true );
		}
	};

	useEffect( () => {
		if ( pagesLoaded && autoContinue ) {
			setTimeout( () => {
				onFinishWithData();
			}, 200 );
		}
	}, [ pagesLoaded ] );
	useEffect( () => {
		try {
			onLoadPages();
		} catch ( e ) {
			console.error( e );
		}
	}, [] );

	if ( ! pagesLoaded || autoContinue ) {
		return <></>;
	}
	return (
		<Modal
			title={ __( "Here's how we will tailor your website", 'kubio' ) }
			className="kubio-black-wizard-onboarding__user-preferences-modal"
			shouldCloseOnClickOutside={ false }
			onRequestClose={ onCancel }
			shouldCloseOnEsc={ false }
			isDismissible={ false }
		>
			<div className="kubio-black-wizard-onboarding__user-preferences-modal__content">
				<div className="kubio-black-wizard-onboarding__user-preferences-modal__content__description">
					{ __(
						"You can deselect any of the suggested customizations if you don't think they would fit your website.",
						'kubio'
					) }
				</div>
				<FrontPageContentToggle
					siteContext={ siteContext }
					generateFrontPage={ generateFrontPage }
					setGenerateFrontPage={ setGenerateFrontPage }
				/>

				<PageListControl
					pagesList={ pagesList }
					setPagesList={ setPagesList }
				/>

				<PluginListControl
					pluginsList={ pluginsList }
					setPluginsList={ setPluginsList }
				/>
			</div>
			<div className="kubio-black-wizard-onboarding__user-preferences-modal__footer">
				<Button isLink onClick={ onCancel }>
					{ __( 'Skip', 'kubio' ) }
				</Button>
				<Button
					variant="primary"
					onClick={ onFinishWithData }
					isBusy={ isBusy }
				>
					{ __( 'Continue', 'kubio' ) }
				</Button>
			</div>
		</Modal>
	);
};

export { UserPreferencesModal };
