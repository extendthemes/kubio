import {
	GutentagSelectControl,
	InputControl,
	TextareaControl,
} from '@kubio/controls';
import { useDebounce } from '@kubio/core';
import { useSiteLogoImages } from '@kubio/global-data';
import { staticAssetURL, getBackendData } from '@kubio/utils';
import {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import classnames from 'classnames';
import _, { map, words } from 'lodash';
import { getterSetterGenerator } from '../utils/control-getter-setter-generator';
import { withStepWrapper } from '../with-step-wrapper';
import { getBusinessTypes } from '../../../businesses';
import { IndustrySuggestionsControl } from '../../industry';
import { getContentLanguages } from '../../../languages';

const siteTypeOptions = [
	{
		value: 'multi-page',
		label: __( 'Multi page', 'kubio' ),
	},
	{
		value: 'one-page',
		label: __( 'Single page', 'kubio' ),
	},
];

const Label = ( { field, label, errors, className, children } ) => {
	return (
		<span
			className={ classnames(
				'kubio-ai-wizard-control-label',
				className,
				{
					'has-errors': errors && !! errors[ field ],
				}
			) }
		>
			{ label }
			{ !! errors && !! errors[ field ] && (
				<span className="error-message">{ errors[ field ] }</span>
			) }
			<div className="kubio-ai-wizard-control-label__extra-info">
				{ children }
			</div>
		</span>
	);
};

const labelsByLevel = [
	'',
	__( 'Too short', 'kubio' ),
	__( 'Almost there', 'kubio' ),
	__( 'Great description', 'kubio' ),
];

const DescriptionMeter = ( { wordsCount } ) => {
	const level = useMemo( () => {
		let result = 0;
		if ( wordsCount > 0 ) {
			if ( wordsCount <= 20 ) {
				result = 1;
			} else if ( wordsCount <= 30 ) {
				result = 2;
			} else {
				result = 3;
			}
		}

		return result;
	}, [ wordsCount ] );

	return (
		<div
			className={ `kubio-short-description-meter kubio-short-description-meter__level-${ level }` }
		>
			<span>{ labelsByLevel[ level ] }</span>
			<ul className={ 'kubio-short-description-meter__lines' }>
				<li />
				<li />
				<li />
			</ul>
		</div>
	);
};

const GeneralInfoStep = withStepWrapper(
	( {
		data,
		updateData,
		isFrontPage = false,
		isRegenerate = false,
		setValidator,
		errors,
		isSetup = false,
	} ) => {
		const { title: defaultBusinessName } = useSiteLogoImages();

		useMemo(
			() =>
				map(
					getBusinessTypes(),
					( { label, description, value } ) => ( {
						value,
						label,
						description,
					} )
				),
			[]
		);
		const shortDescriptionOptional = getBackendData(
			'aiWizardDescriptionOptional',
			false
		);
		const generateGetterSetter = useCallback(
			( path, fallback = '' ) =>
				getterSetterGenerator( data, path, updateData, fallback ),
			[ data, updateData ]
		);

		const websiteIndustryGetterSetter = generateGetterSetter( 'industry' );
		const shortDescGetterSetter = generateGetterSetter( 'short_desc' );
		const businessTypeGetterSetter = generateGetterSetter(
			'business_type',
			'Business'
		);
		const businessNameGetterSetter = generateGetterSetter(
			'business_name',
			defaultBusinessName
		);

		const [ wordsCount, setWordsCount ] = useState(
			words( shortDescGetterSetter.value ).length
		);
		const setWordsCountDebounced = useDebounce( setWordsCount, 150 );
		const websiteTypeGetterSetter =
			generateGetterSetter( 'structure_type' );
		const websiteType = websiteTypeGetterSetter.value;
		useEffect( () => {
			setWordsCountDebounced(
				words( shortDescGetterSetter.value ).length
			);
		}, [ setWordsCountDebounced, shortDescGetterSetter ] );

		const industryLanguage = useMemo( () => {
			const languageOptions = _.map(
				getContentLanguages(),
				( label, value ) => ( {
					label,
					value,
				} )
			);
			const adminLanguage = getBackendData( 'adminLanguage' );
			const adminLanguageInList = languageOptions.find( ( option ) => {
				return option.value === adminLanguage;
			} );
			return adminLanguageInList ? adminLanguage : 'en_US';
		}, [] );
		// hacky, as the state does not update word count for validator
		const wordCountRef = useRef();
		wordCountRef.current = wordsCount;

		useEffect( () => {
			setValidator( () => {
				const nextErrors = {
					business_name: null,
					business_type: null,
					short_desc: null,
					industry: null,
				};
				if (
					! websiteIndustryGetterSetter.value &&
					shortDescriptionOptional
				) {
					nextErrors.industry = __(
						'Website topic cannot be empty!',
						'kubio'
					);
				}
				if ( ! businessNameGetterSetter.value ) {
					nextErrors.business_name = __(
						'Website name cannot be empty!',
						'kubio'
					);
				}

				if ( ! businessTypeGetterSetter.value ) {
					nextErrors.business_type = __(
						'Website type cannot be empty!',
						'kubio'
					);
				}

				if (
					! shortDescGetterSetter.value &&
					! shortDescriptionOptional
				) {
					nextErrors.short_desc = __(
						'Website description cannot be empty!',
						'kubio'
					);
				} else if ( wordCountRef.current > 100 ) {
					nextErrors.short_desc = __(
						'Website description exceeds 100 words. Please edit & keep it under the limit to proceed.',
						'kubio'
					);
				}

				return nextErrors;
			} );
		}, [
			businessNameGetterSetter.value,
			businessTypeGetterSetter.value,
			setValidator,
			shortDescGetterSetter.value,
			websiteIndustryGetterSetter.value,
			wordsCount,
		] );

		return (
			<div className="kubio-ai-wizard__general-info">
				<div className={ 'kubio-ai-wizard-form-fields' }>
					<div className="kubio-ai-wizard__columns-layout">
						<InputControl
							label={
								<Label
									label={ __( 'Website name', 'kubio' ) }
									field="business_name"
									errors={ errors }
								/>
							}
							className={ classnames(
								'kubio-ai-wizard__general-info__business-name',
								errors?.business_name && 'has-errors'
							) }
							{ ...businessNameGetterSetter }
						/>
						<div
							className={ classnames(
								'kubio-ai-wizard__general-info__industry',
								{ 'has-errors': errors?.industry }
							) }
						>
							<Label
								label={ __( 'Website Topic', 'kubio' ) }
								field="industry"
								className="components-truncate components-text components-input-control__label"
								errors={ errors }
							/>
							<IndustrySuggestionsControl
								className={ classnames(
									errors?.industry && 'has-errors'
								) }
								value={ websiteIndustryGetterSetter.value }
								onChange={
									websiteIndustryGetterSetter.onChange
								}
								locale={ industryLanguage }
								allowCustomIndustries={ false }
								websiteType={ websiteType }
								placeholder={ __( 'Select Topic', 'kubio' ) }
							/>
						</div>

						{ isFrontPage && ! isRegenerate && ! isSetup && (
							<GutentagSelectControl
								label={ __( 'Website structure', 'kubio' ) }
								inlineLabel={ false }
								options={ siteTypeOptions }
								className="kubio-ai-wizard__website-structure-select"
								popoverClassName={
									'kubio-ai-wizard__select-control-dropdown'
								}
								{ ...generateGetterSetter(
									'structure_type',
									'multi-page'
								) }
							/>
						) }
					</div>
				</div>

				<div className={ 'kubio-ai-wizard-form-fields no-gap' }>
					<div className="kubio-ai-wizard-business-desc">
						<TextareaControl
							label={
								<Label
									label={
										<span>
											{ __(
												'Short description of the website',
												'kubio'
											) }
											{ shortDescriptionOptional && (
												<span
													className={
														'components-base-control__label__appendix'
													}
												>
													(
													{ __(
														'Optional',
														'kubio'
													) }
													)
												</span>
											) }
										</span>
									}
									field="short_desc"
								>
									<DescriptionMeter
										wordsCount={ wordsCount }
									/>
								</Label>
							}
							className={ classnames(
								'kubio-ai-wizard-business-desc-field',
								errors?.short_desc && 'has-errors'
							) }
							//placeholder={descriptionPlaceholder}
							rows={ 10 }
							{ ...shortDescGetterSetter }
						/>
						<div className="wizard-field-info">
							<span className="error-message">
								{ errors?.short_desc }
							</span>

							<span
								className={ classnames( {
									'error-message': wordsCount > 100,
								} ) }
							>
								{ wordsCount }/100
							</span>
						</div>

						<div
							className={
								'kubio-ai-wizard-business-desc__recommendations'
							}
						>
							<div
								className={
									'kubio-ai-wizard-business-desc__recommendations__title'
								}
							>
								<img
									src={ staticAssetURL(
										'ai-assets/recommendations-icon.svg'
									) }
									alt=""
								/>
								<span>
									{ __( 'Recommendations', 'kubio' ) }
								</span>
							</div>
							<div
								className={
									'kubio-ai-wizard-business-desc__recommendations__body'
								}
							>
								<span>
									{ __(
										'A few important things to mention in your description:',
										'kubio'
									) }
								</span>
								<ul>
									<li>
										{ __( 'your main activity', 'kubio' ) }
									</li>
									<li>
										{ __(
											'main products or services',
											'kubio'
										) }
									</li>
									<li>
										{ __(
											'the purpose of the website',
											'kubio'
										) }
									</li>
								</ul>
							</div>
						</div>
					</div>
				</div>
			</div>
		);
	}
);

export { GeneralInfoStep, Label };
