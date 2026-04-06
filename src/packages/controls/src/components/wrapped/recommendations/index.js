import {
	useKubioNotices,
	withComputedData,
	WithDataPathTypes,
} from '@kubio/core';
import { getBackendData } from '@kubio/utils';
import { Icon } from '@wordpress/components';
import { useMemo, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import _, { get, noop } from 'lodash';
import { SelectControlWithPath } from '../../../style-controls';
import { LinkControlWithData } from '../with-data/link/link-control-with-data';
import { linkTypeOptions, linkTypeValues } from './config';
import {
	SiteleadsPhoneNrControls,
	ContactFormsControls,
	FluentBookingControls,
	NewsletterControls,
} from './controls';
import { onChangeContactForm } from './controls/contact-form-controls';
import { onChangeFluentForm } from './controls/fluent-booking-controls';
import {
	useSiteleads,
	useContactForms,
	useFluentBooking,
	useNewsletters,
	useRecommendationPages,
} from './hooks';
import {
	useGlobalSessionProp,
	useSetGlobalSessionProp,
} from '@kubio/editor-data';
import {
	defaultSettingsBaseURL,
	useShouldImportDefaults,
	useShowButtonActionOptions,
} from './hooks/use-generic-plugin';
import { registerRecommendationStore } from './store';
import { useDispatch } from '@wordpress/data';
import apiFetch from '@wordpress/api-fetch';
import { addQueryArgs } from '@wordpress/url';
import { GenericLoader, InstallingLoader } from './components';

//register the store
registerRecommendationStore();

const useContactFormApi = () => {
	const useParentContactFormApi = get(
		top,
		'kubio.blockLibrary.useContactFormApi',
		noop
	);

	const { retrieve: refreshContactFormList } = useParentContactFormApi();

	return refreshContactFormList || noop;
};

const Control = ( { computed, dataHelper } ) => {
	const { linkType, recommendation } = computed;

	const [ reqOngoing, setReqOngoing ] = useState( false );
	const { createErrorNotice } = useKubioNotices();
	const setRefreshSiteLeadsPreview = useSetGlobalSessionProp(
		'refreshSiteLeadsPreview',
		{}
	);
	const { updateRecommendationSettings = noop } =
		useDispatch( 'kubio/recommendations' ) || {};

	const { onInsertNewRecommendationPageIfNotExists } =
		useRecommendationPages();
	const siteleadsData = useSiteleads();
	const newsLetterData = useNewsletters();
	const contactFormData = useContactForms();
	const fluentBookingData = useFluentBooking();

	const refreshContactFormList = useContactFormApi();

	const handleContactFormChange = async ( newId ) => {
		await onChangeContactForm( {
			newId,
			dataHelper,
			onInsertNewRecommendationPageIfNotExists,
		} );
	};

	const handlePopupChange = async ( newId ) => {
		dataHelper.setAttribute( 'recommendation.newsletter.id', newId );
	};

	const handleSiteleadsChange = async ( newId ) => {
		dataHelper.setAttribute( 'recommendation.siteleads.id', newId );
	};
	const handleFluentForm = async ( newId ) => {
		await onChangeFluentForm( {
			newId,
			dataHelper,
			onInsertNewRecommendationPageIfNotExists,
		} );
	};

	const [ isSelectOpened, setIsSelectOpened ] = useShowButtonActionOptions();

	const shouldImportDefaults = useShouldImportDefaults();
	const allowSiteLeadsRecommendations = getBackendData(
		'allowSiteLeadsRecommendations'
	);
	const handleLinkTypeChange = async ( newValue ) => {
		dataHelper.setAttribute( 'linkType', newValue );
		dataHelper.setSessionProp( 'viewRecommendationPage', false );
		let items, firstId;

		setIsSelectOpened( false );

		try {
			setReqOngoing( true );
			switch ( newValue ) {
				case linkTypeValues.NEWSLETTER:
					items =
						await newsLetterData?.onInstallAndInitIfNeededAndFetchItems?.();

					let defaultForm = items?.find?.( ( item ) =>
						item?.label?.toLowerCase?.()?.includes?.( 'click' )
					);
					if ( ! defaultForm ) {
						defaultForm = items?.[ 0 ];
					}

					handlePopupChange( defaultForm?.value );
					break;

				case linkTypeValues.CONTACT_FORM:
					items =
						await contactFormData?.onInstallAndInitIfNeededAndFetchItems?.();
					refreshContactFormList();
					firstId = items?.[ 0 ]?.value;
					//if id exists and another is not set
					if ( firstId && ! recommendation?.contactForm?.id ) {
						handleContactFormChange( firstId );
					}
					break;

				case linkTypeValues.FLUENT_BOOKING:
					items =
						await fluentBookingData?.onInstallAndInitIfNeededAndFetchItems?.();
					firstId = items?.[ 0 ]?.value;
					//if id exists and another is not set
					if ( firstId && ! recommendation?.fluentBooking?.id ) {
						handleFluentForm( firstId );
					}
					break;
				case linkTypeValues.PHONE:
				case linkTypeValues.WHATSAPP:
					if ( allowSiteLeadsRecommendations ) {
						const siteLeadsIsActive = siteleadsData.pluginIsActive;
						const initParams = {
							type: newValue,
							start_source: 'button-action',
						};
						if ( ! siteLeadsIsActive ) {
							items =
								await siteleadsData?.onInstallAndInitIfNeededAndFetchItems?.(
									{ initParams }
								);
							if ( ! _.isEmpty( items ) ) {
								const defaultItem = items?.[ 0 ];

								const recommendationChanges = {
									siteleads: {
										pluginIsActive: true,
										pluginIsInstalled: true,
										itemList: items,
									},
								};
								updateRecommendationSettings?.(
									recommendationChanges
								);

								setRefreshSiteLeadsPreview( Math.random() );

								const defaultWidgetId = defaultItem?.value;

								//if id exists and another is not set
								if (
									defaultWidgetId &&
									! recommendation?.siteleads?.id
								) {
									handleSiteleadsChange( defaultWidgetId );
								}

								setTimeout( () => {
									top?.kubioOnReloadClassicThemeIframeContent?.();
								}, 100 );
							}
						}
					}

					if ( ! shouldImportDefaults.values[ newValue ] ) {
						break;
					}

					shouldImportDefaults.setImportDefaults( newValue, false );

					try {
						await apiFetch( {
							path: addQueryArgs( defaultSettingsBaseURL, {
								plugin: newValue,
							} ),
						} );
					} catch ( err ) {}

					break;
			}
		} catch ( err ) {
			createErrorNotice( err?.message );
		} finally {
			setReqOngoing( false );
		}
	};

	const selectedOptionIcon = useMemo( () => {
		const selectedOption = linkTypeOptions.find(
			( item ) => item.value === linkType
		);
		if ( ! selectedOption ) {
			return <></>;
		}
		return (
			<div
				className={
					'kubio-recommendation-control__item__icon-container'
				}
			>
				<Icon
					icon={ selectedOption?.icon }
					className="kubio-recommendation-control__dropdown-icon-prefix"
				/>
			</div>
		);
	}, [ linkType ] );

	const linkAttribute = dataHelper.getAttribute( 'link', {} );
	const isLinkWithValue =
		linkType === linkTypeValues.LINK &&
		!! linkAttribute?.value &&
		linkAttribute?.value !== '#';

	const forceOpened = isSelectOpened && ! isLinkWithValue;

	const linkTypeOptionsWithInstallUpdated = useMemo( () => {
		return linkTypeOptions.map( ( item ) => {
			let removeDescription = false;
			switch ( item.value ) {
				case linkTypeValues.CONTACT_FORM:
					if ( contactFormData?.pluginIsActive ) {
						removeDescription = true;
					}
					break;
				case linkTypeValues.NEWSLETTER:
					if ( newsLetterData?.pluginIsActive ) {
						removeDescription = true;
					}
					break;
				case linkTypeValues.FLUENT_BOOKING:
					if ( fluentBookingData?.pluginIsActive ) {
						removeDescription = true;
					}
					break;
				case linkTypeValues.WHATSAPP:
				case linkTypeValues.PHONE:
					if ( siteleadsData?.pluginIsActive ) {
						removeDescription = true;
					}
					break;
			}
			if ( removeDescription ) {
				return _.omit( item, 'description' );
			}
			return item;
		} );
	}, [
		contactFormData?.pluginIsActive,
		newsLetterData?.pluginIsActive,
		siteleadsData?.pluginIsActive,
		fluentBookingData?.pluginIsActive,
	] );

	return (
		<>
			{ getBackendData(
				'recommendations.displayButtonActionsOptions'
			) && (
				<SelectControlWithPath
					label={ __( 'Button action', 'kubio' ) }
					options={ linkTypeOptionsWithInstallUpdated }
					value={ linkType }
					onChange={ handleLinkTypeChange }
					type={ WithDataPathTypes.ATTRIBUTE }
					disabled={ reqOngoing }
					inlineLabel={ false }
					selectedOptionPrefix={ selectedOptionIcon }
					className="kubio-recommendation-control__select"
					forceOpened={ forceOpened }
					itemRenderer={ ( props ) => {
						return (
							<div
								className={
									'kubio-recommendation-control__item'
								}
							>
								<div
									className={
										'kubio-recommendation-control__item__icon-container'
									}
								>
									<Icon icon={ props?.icon } size={ 20 } />
								</div>

								<div>
									<p
										className={
											'kubio-recommendation-control__item__label'
										}
									>
										{ props.label }
									</p>
									{ props.description && (
										<p
											className={
												'kubio-recommendation-control__item__description'
											}
										>
											{ props.description }
										</p>
									) }
								</div>
							</div>
						);
					} }
				/>
			) }
			{ linkType === linkTypeValues.LINK && <LinkControlWithData /> }
			{ linkType === linkTypeValues.PHONE && (
				<SiteleadsPhoneNrControls
					bubbleChannel="phone"
					pluginData={ siteleadsData }
				/>
			) }
			{ linkType === linkTypeValues.WHATSAPP && (
				<SiteleadsPhoneNrControls
					bubbleChannel="whatsapp"
					pluginData={ siteleadsData }
				/>
			) }
			{ linkType === linkTypeValues.NEWSLETTER && (
				<NewsletterControls pluginData={ newsLetterData } />
			) }
			{ linkType === linkTypeValues.CONTACT_FORM && (
				<ContactFormsControls pluginData={ contactFormData } />
			) }
			{ linkType === linkTypeValues.FLUENT_BOOKING && (
				<FluentBookingControls pluginData={ fluentBookingData } />
			) }
		</>
	);
};

const useComputed = ( dataHelper ) => {
	const linkType = dataHelper.getAttribute( 'linkType' );
	const linkLabel = __( 'Button link', 'kubio' );

	return {
		linkType,
		linkLabel,
		recommendation: dataHelper.getAttribute( 'recommendation', {} ),
	};
};
const LinkRecommendationsControlWithData =
	withComputedData( useComputed )( Control );

const RecommendationsControlsGenericLoader = GenericLoader;
const RecommendationsControlInstallingLoader = InstallingLoader;
export {
	LinkRecommendationsControlWithData,
	useSiteleads,
	RecommendationsControlsGenericLoader,
	RecommendationsControlInstallingLoader,
};
