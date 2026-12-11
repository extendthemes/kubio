import { useAIData } from '@kubio/ai';
import { Button } from '@wordpress/components';
import { useDispatch } from '@wordpress/data';
import { useCallback, useEffect, useRef, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import _ from 'lodash';
import { OverlayClicked } from '../../black-wizard-skeleton/overlay-clicked';
import { WizardContent } from './components';

import {
	removeCachedAllMergedAttributes,
	useUnloadStoreEntities,
} from '@kubio/core';
import { getBackendData, kubioCloneDeep } from '@kubio/utils';
import {
	BlackWizardSidebarSlotFill,
	useBlackWizardContext,
} from '../../black-wizard-skeleton';
import { BlackWizardGenerator } from './black-wizard-generator';

const autoStartBlackWizardOnboarding = getBackendData(
	'autoStartBlackWizardOnboarding'
);

let autoStartBlackWizardOnboardingFinished = false;

const onFinishedAutoStartBlackWizard = () => {
	autoStartBlackWizardOnboardingFinished = false;
};
const Wizard = ( { onFinish, overlayClicked } ) => {
	const [ localAIData, setLocalAIData ] = useAIData();
	const [ isGenerating, setIsGenerating ] = useState( false );
	const localAIDataRef = useRef( localAIData );
	const { setShowSidebar } = useBlackWizardContext();
	const [ validationErrors, setValidationErrors ] = useState();

	const clearValidationErrors = useCallback( ( newLocalAIData ) => {
		setValidationErrors( ( prevValidationErrors ) => {
			let newValidationErrors = prevValidationErrors;

			const hasIndustryValidationError = prevValidationErrors?.industry;
			const industryIsPresent = newLocalAIData?.siteContext?.industry;
			if ( hasIndustryValidationError && industryIsPresent ) {
				newValidationErrors = _.cloneDeep( newValidationErrors );
				_.unset( newValidationErrors, 'industry' );
			}

			const hasBusinessNameValidationError =
				prevValidationErrors?.businessName;
			const businessNameIsPresent =
				newLocalAIData?.siteContext?.business_name;
			if ( hasBusinessNameValidationError && businessNameIsPresent ) {
				newValidationErrors = _.cloneDeep( newValidationErrors );
				_.unset( newValidationErrors, 'businessName' );
			}

			return newValidationErrors;
		} );
	}, [] );

	const updateLocalAIData = useCallback( ( value ) => {
		const newValue = { ...value };
		localAIDataRef.current = newValue;
		setLocalAIData( newValue );
		clearValidationErrors( newValue );
	}, [] );

	useEffect( () => {
		if (
			autoStartBlackWizardOnboarding &&
			! autoStartBlackWizardOnboardingFinished
		) {
			setIsGenerating( true );
		}
	}, [] );

	const getLocalAIDataInRealTime = useCallback( () => {
		return localAIDataRef.current;
	}, [] );

	const updateLocalAIDataPath = useCallback(
		/**
		 *
		 * @param {string|[string,any]} path
		 * @param {string}              value
		 */
		( path, value ) => {
			let nextValue = kubioCloneDeep( getLocalAIDataInRealTime() );
			if ( _.isArray( path ) ) {
				path.forEach( ( p ) => {
					const [ key, val ] = p;
					nextValue = _.set( nextValue, key, kubioCloneDeep( val ) );
				} );
				updateLocalAIData( nextValue );
			} else if ( path ) {
				nextValue = _.set( nextValue, path, kubioCloneDeep( value ) );
				updateLocalAIData( nextValue );
			}
		},
		[ localAIData, updateLocalAIData ]
	);
	const getSiteContextValue = useCallback( ( path, fallback ) => {
		path = Array.isArray( path ) ? path.join( '.' ) : path;
		return _.get(
			getLocalAIDataInRealTime(),
			`siteContext.${ path }`,
			fallback
		);
	}, [] );

	const { clearSelectedBlock } = useDispatch( 'core/block-editor' );
	const { openSidebar, setIsNavigationPanelOpened } =
		useDispatch( 'kubio/edit-site' ) || {};
	//unselect block when this sidebar is shown
	useEffect( () => {
		clearSelectedBlock().then( () => {
			openSidebar?.( 'document' );
		} );
		setIsNavigationPanelOpened?.( false );
	}, [ clearSelectedBlock, openSidebar, setIsNavigationPanelOpened ] );

	const footerRef = useRef();

	const onStartGenerating = () => {
		setShowSidebar( false );
		setIsGenerating( true );
	};

	const onGenerate = () => {
		const aiDataInRealTime = getLocalAIDataInRealTime();
		const hasIndustry = _.get( aiDataInRealTime, 'siteContext.industry' );

		if ( hasIndustry ) {
			onStartGenerating();
		} else {
			onFinish?.();
		}
	};

	const onGenerateFinished = () => {
		if ( autoStartBlackWizardOnboarding ) {
			onFinishedAutoStartBlackWizard();
		}
		onFinish?.();
	};
	const resetEntities = useUnloadStoreEntities();
	const onResetChanges = ( callback ) => {
		const { requestIdleCallback } = window;
		resetEntities();
		// resetUndoStack();
		removeCachedAllMergedAttributes();
		// reset page context when changing the entity
		const { onResetAiData } = localAIData;
		onResetAiData?.();
		requestIdleCallback( callback );
	};
	const onSkip = () => {
		// skipped: a reload doesn't start the onboarding again ( the link works until a post is saved )
		const url = new URL( window.location.href );
		if ( url.searchParams.has( 'black-wizard-onboarding' ) ) {
			url.searchParams.delete( 'black-wizard-onboarding' );
			window.history.replaceState( null, '', url.toString() );
		}

		onResetChanges( () => {
			onFinish?.();
		} );
	};
	const industry = _.get( localAIData, 'siteContext.industry' );
	const businessName = _.get( localAIData, 'siteContext.business_name' );
	const getValidationErrors = () => {
		const errors = {};

		if ( ! industry ) {
			errors.industry = __( 'Field is Required', 'kubio' );
		}

		if ( ! businessName ) {
			errors.businessName = __( 'Field is Required', 'kubio' );
		}

		return errors;
	};

	const ref = useRef();
	const onScrollToErrorTimeoutRef = useRef();

	//Scroll to the first validation error you encounter when the finish button is clicked
	const onScrollToError = () => {
		const containerNode = ref.current;
		if ( ! containerNode ) {
			return;
		}
		const getNodeIsInViewport = ( node ) => {
			if ( ! node ) {
				return;
			}
			// Get the bounding rectangles of both the container and the element
			const containerRect = containerNode.getBoundingClientRect();
			const elementRect = node.getBoundingClientRect();

			// Check if the element is within the visible bounds of the container
			const isVisible =
				elementRect.top >= containerRect.top &&
				elementRect.left >= containerRect.left &&
				elementRect.bottom <= containerRect.bottom &&
				elementRect.right <= containerRect.right;

			return isVisible;
		};

		const firstErrorNode = containerNode.querySelector(
			'.kubio-black-wizard-onboarding__control__error'
		);

		if ( ! firstErrorNode ) {
			return;
		}
		if ( ! getNodeIsInViewport( firstErrorNode ) ) {
			firstErrorNode.scrollIntoView();
		}
	};
	const onScrollToValidationErrorWithTimeout = () => {
		clearTimeout( onScrollToErrorTimeoutRef.current );
		onScrollToErrorTimeoutRef.current = setTimeout( () => {
			onScrollToError();
		}, 100 );
	};

	useEffect( () => {
		return () => {
			clearTimeout( onScrollToErrorTimeoutRef.current );
		};
	}, [] );
	const onFinishButtonClicked = () => {
		const newErrors = getValidationErrors();
		setValidationErrors( newErrors );
		if ( _.isEmpty( newErrors ) ) {
			onGenerate();
		} else {
			onScrollToValidationErrorWithTimeout();
		}
	};

	// const finishButtonLabel = hasIndustry
	// 	? __( 'Generate Homepage', 'kubio' )
	// 	: __( 'Open Kubio Editor', 'kubio' );
	const finishButtonLabel = __( 'Finish Setup', 'kubio' );
	return (
		<BlackWizardSidebarSlotFill.Fill>
			<div ref={ ref } className="kubio-black-wizard-onboarding">
				<div className="kubio-black-wizard-onboarding__header">
					<h2 className="kubio-black-wizard-onboarding__header__title">
						{ __( 'Initial Setup', 'kubio' ) }
					</h2>
					<p className="kubio-black-wizard-onboarding__header__description">
						{ __(
							"Let's set up your website essentials.",
							'kubio'
						) }
					</p>
				</div>
				<div className="kubio-black-wizard-onboarding__content">
					<WizardContent
						updateLocalAIDataPath={ updateLocalAIDataPath }
						localAIDataRef={ localAIDataRef }
						getLocalAIDataInRealTime={ getLocalAIDataInRealTime }
						getSiteContextValue={ getSiteContextValue }
						validationErrors={ validationErrors }
					/>
				</div>
				<div
					ref={ footerRef }
					className="kubio-black-wizard-onboarding__footer"
				>
					<Button onClick={ onSkip } variant="secondary">
						{ __( 'Skip', 'kubio' ) }
					</Button>
					<Button
						onClick={ onFinishButtonClicked }
						className="kubio-ai-button"
					>
						{ finishButtonLabel }
					</Button>

					{ overlayClicked && (
						<OverlayClicked footerRef={ footerRef } />
					) }
				</div>
			</div>
			{ isGenerating && (
				<BlackWizardGenerator onFinish={ onGenerateFinished } />
			) }
		</BlackWizardSidebarSlotFill.Fill>
	);
};

export { Wizard };
