import { useCallback, useMemo, useState } from '@wordpress/element';
import { isEmpty } from 'lodash';

import { Wizard } from '@kubio/controls';
import { KubioAI } from '@kubio/icons';
import { mergeNoArrays } from '@kubio/utils';
import {
	Button,
	Flex,
	FlexBlock,
	FlexItem,
	Icon,
	Modal,
} from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';
import { close } from '@wordpress/icons';
import { wizardSteps } from './steps';
import { useAIData } from '../../hooks';
import { useIsAIConnected } from '../../hooks/use-ai-data';
import { saveAiGeneralSettings } from '../../api';
import { withStepWrapper } from './with-step-wrapper';

const AIWizard = ( {
	onFinish: onWizardFinished,
	isFrontPage: isFrontPageFallback = false,
	isRegenerate = false,
	forceGenerateTitle = false,
	isSetup = false,
	onCancel,
	checkPageType = true,
	startWithAIFrontPage = false,
	isNewPageWizard = false,
	stepsFilter = null,
	startStep: defaultStartStep = null,
	modalTitle: defaultModalTitle = null,
	finishLabel = null,
} ) => {
	const [
		{
			siteContext: siteContextBase = {},
			isFrontPage: contextIsFrontPage,
			pageContext: pageContextBase = {},
		},
		updateAIData,
	] = useAIData();
	const [ initialIsConnected ] = useIsAIConnected();

	//use a separate state, so when you login the step does not disappears
	const [ isConnected ] = useState( initialIsConnected );
	const isFrontPage = isRegenerate ? contextIsFrontPage : isFrontPageFallback;

	const [ siteContext, setSiteContext ] = useState( siteContextBase );
	const [ pageContext, setPageContext ] = useState( {
		purpose: 'general',
		...( isRegenerate ? pageContextBase : {} ),
	} );

	const updatePageContext = useCallback( ( value ) => {
		setPageContext( ( prevValue ) =>
			mergeNoArrays( {}, prevValue, value )
		);
	}, [] );

	const updateSiteContext = useCallback( ( value ) => {
		setSiteContext( ( prevValue ) => {
			const result = mergeNoArrays( {}, prevValue, value );
			return result;
		} );
	}, [] );

	const onFinish = useCallback( () => {
		const nextAIData = {
			siteContext,
			pageContext,
			pageTitle: pageContext.title,
			isFrontPage,
			isRegenerate,
		};

		updateAIData( nextAIData );
		saveAiGeneralSettings( siteContext );
		onWizardFinished( nextAIData );
	}, [
		siteContext,
		pageContext,
		isFrontPage,
		isRegenerate,
		updateAIData,
		onWizardFinished,
	] );

	const steps = useMemo( () => {
		if ( stepsFilter ) {
			return stepsFilter( wizardSteps );
		}

		return wizardSteps
			.map( ( step ) => {
				const { name } = step;

				switch ( name ) {
					case 'page-info':
						if ( isFrontPage || isSetup ) {
							return null;
						}

						break;
					case 'final-step':
						if ( isConnected ) {
							return null;
						}
						break;
				}

				return step;
			} )
			.filter( Boolean );
	}, [ stepsFilter, isFrontPage, isSetup, isConnected ] );

	const stepRender = useCallback(
		( step ) => {
			const { component: Component, name } = step;

			let data = siteContext;
			let updateData = updateSiteContext;

			switch ( name ) {
				case 'page-info':
					data = pageContext;
					updateData = updatePageContext;
					break;
			}

			return (
				<Component
					key={ name }
					data={ data }
					updateData={ updateData }
					onFinish={ onFinish }
					onCancel={ onCancel }
					isSetup={ isSetup }
					isRegenerate={ isRegenerate }
					isFrontPage={ isFrontPage }
					checkPageType={ checkPageType }
					isNewPageWizard={ isNewPageWizard }
					startWithAIFrontPage={ startWithAIFrontPage }
				/>
			);
		},
		[
			checkPageType,
			isFrontPage,
			isNewPageWizard,
			isRegenerate,
			isSetup,
			onCancel,
			onFinish,
			pageContext,
			siteContext,
			startWithAIFrontPage,
			updatePageContext,
			updateSiteContext,
		]
	);

	const startStep = useMemo( () => {
		if ( defaultStartStep ) {
			return defaultStartStep;
		}

		const isUtilityModal = isSetup || isRegenerate || isNewPageWizard;

		if (
			isSetup &&
			! isConnected &&
			siteContext?.industry &&
			siteContext?.language
		) {
			return 'final-step';
		}
		if (
			isEmpty( siteContext.short_desc ) &&
			isFrontPage &&
			! isUtilityModal
		) {
			return 'welcome';
		}

		if ( isSetup || isFrontPage || isEmpty( siteContext.short_desc ) ) {
			return 'general-info';
		}

		return 'page-info';
	}, [
		isFrontPage,
		isNewPageWizard,
		isRegenerate,
		isSetup,
		siteContext.short_desc,
		defaultStartStep,
	] );

	const initialBackLabel = useMemo( () => {
		if ( isRegenerate ) {
			return __( 'Close AI wizard 🧙‍♂️', 'kubio' );
		}

		return __( 'Skip AI wizard 🧙‍♂️', 'kubio' );
	}, [ isRegenerate ] );

	const modalTitle = useMemo( () => {
		if ( defaultModalTitle ) {
			return defaultModalTitle;
		}

		if ( isSetup ) {
			return __( 'Configure Kubio AI', 'kubio' );
		}

		// translators: %s is the type of page e.g. front page, inner page
		let textTemplate = __( 'Generate %s', 'kubio' );
		const content = isFrontPage
			? __( 'front page', 'kubio' )
			: __( 'page', 'kubio' );
		if ( isRegenerate && ! forceGenerateTitle ) {
			// translators: %s is the type of page e.g. front page, inner page
			textTemplate = __( 'Regenerate %s', 'kubio' );
		}

		return sprintf( textTemplate, content );
	}, [
		defaultModalTitle,
		forceGenerateTitle,
		isFrontPage,
		isRegenerate,
		isSetup,
	] );

	return (
		<Modal
			className={ 'kubio-ai-wizard-modal' }
			overlayClassName={ 'kubio-ai-welcome-step__close-modal' }
			shouldCloseOnClickOutside={ false }
			// Esc closes it like the close button: the modal plays its exit animation before this, so without a close
			// here it faded out and came back
			onRequestClose={ onCancel }
			title={
				<Flex>
					<FlexBlock className="kubio-ai-wizard-modal__title">
						<Icon
							icon={ KubioAI }
							className="kubio-ai-logo-colored kubio-ai-logo-animated"
						/>
						{ modalTitle }
					</FlexBlock>
					<FlexItem>
						<Button
							onClick={ onCancel }
							icon={ close }
							label={ __( 'Close', 'kubio' ) }
						/>
					</FlexItem>
				</Flex>
			}
			isDismissible={ false }
		>
			<Wizard
				onFinish={ onFinish }
				startStep={ startStep }
				showDots={ false }
				initialBackButton={ {
					label: initialBackLabel,
					onClick: onCancel,
				} }
				finishLabel={ finishLabel }
				steps={ steps }
				stepRender={ stepRender }
				Footer={ null }
			/>
		</Modal>
	);
};

AIWizard.withStepWrapper = withStepWrapper;

export { AIWizard };
