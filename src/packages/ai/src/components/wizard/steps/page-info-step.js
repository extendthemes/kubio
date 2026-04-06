import {
	GutentagSelectControl,
	InputControl,
	TextareaControl,
} from '@kubio/controls';
import { useCallback, useEffect, useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import classnames from 'classnames';
import { get, words } from 'lodash';
import { getterSetterGenerator } from '../utils/control-getter-setter-generator';
import { withStepWrapper } from '../with-step-wrapper';
import { Label } from './general-info-step';
import {
	defaultDescriptionByPurpose,
	descriptionPlaceholder,
	pageTypes,
} from './page-types-and-descriptions';
import { findPagePurpose } from './string-similarity';

const PageInfoStep = withStepWrapper(
	( {
		data,
		rawUpdateData: updateData,
		setNextStepIsDisabled,
		errors,
		setErrors,
	} ) => {
		const generateGetterSetter = useCallback(
			( path, fallback = '' ) =>
				getterSetterGenerator( data, path, updateData, fallback ),
			[ data, updateData ]
		);

		const pageTitle = generateGetterSetter( 'title', '' );

		const shortDescription = generateGetterSetter( 'short_desc' );

		const isInitPhase = useRef( true );
		const descWordCount = words( shortDescription.value || '' ).length;

		const purpose = data?.purpose || 'general';

		const prevPageTitle = useRef();

		useEffect( () => {
			if (
				prevPageTitle.current === pageTitle.value ||
				!! shortDescription.value
			) {
				return;
			}

			prevPageTitle.current = pageTitle.value;

			const nextPurpose = findPagePurpose(
				pageTitle.value || '',
				pageTypes.map( ( elem ) => elem.value ),
				purpose
			).toLowerCase();

			updateData( {
				short_desc:
					prevPageTitle.current !== pageTitle.value ||
					shortDescription.value === ''
						? get( defaultDescriptionByPurpose, nextPurpose, '' )
						: shortDescription.value,
				purpose: nextPurpose,
			} );
		}, [ pageTitle.value, purpose, shortDescription.value, updateData ] );

		const onPurposeChange = useCallback(
			( nextValue ) => {
				updateData( {
					purpose: nextValue,
					short_desc: get(
						defaultDescriptionByPurpose,
						nextValue,
						''
					),
				} );
			},
			[ updateData ]
		);

		const onTitleChange = useCallback(
			( nextValue ) => {
				pageTitle.onChange( nextValue );
			},
			[ pageTitle ]
		);

		// Update error messages
		useEffect( () => {
			const nextErrors = {};

			if ( ! pageTitle.value?.trim?.() && ! isInitPhase.current ) {
				nextErrors.page_title = __(
					'Page title cannot be empty!',
					'kubio'
				);
			}

			if ( descWordCount > 100 ) {
				nextErrors.short_desc = __(
					'Page description exceeds 100 words. Please edit & keep it under the limit to proceed.',
					'kubio'
				);
			}

			if ( descWordCount === 0 ) {
				nextErrors.short_desc = __(
					'Page description cannot be empty!',
					'kubio'
				);
			}

			setErrors( nextErrors );
			setNextStepIsDisabled(
				!! Object.values( nextErrors ).filter( Boolean ).length ||
					pageTitle.value === ''
			);

			if ( isInitPhase.current ) {
				isInitPhase.current = false;
			}
		}, [
			pageTitle.value,
			descWordCount,
			setNextStepIsDisabled,
			setErrors,
		] );

		return (
			<div className="kubio-ai-wizard-form-fields">
				<InputControl
					label={
						<Label
							label={ __( 'Page title', 'kubio' ) }
							field={ 'page_title' }
							errors={ errors }
						/>
					}
					className={ classnames(
						errors?.page_title && 'has-errors'
					) }
					{ ...pageTitle }
					onChange={ onTitleChange }
					autoComplete={ 'off' }
					role="presentation"
				/>

				<GutentagSelectControl
					label={ __( 'Page purpose', 'kubio' ) }
					placeholder={ __( 'Select page purpose', 'kubio' ) }
					options={ pageTypes }
					value={ purpose }
					onChange={ onPurposeChange }
					popoverClassName={
						'kubio-ai-wizard__select-control-dropdown'
					}
				/>

				<div>
					<TextareaControl
						label={ __( 'Short description of the page', 'kubio' ) }
						className={ classnames(
							'kubio-ai-wizard-page-desc-field',
							errors?.short_desc && 'has-errors'
						) }
						placeholder={ descriptionPlaceholder }
						rows={ 6 }
						{ ...shortDescription }
					/>
					<div className="kubio-ai-wizard-textarea-desc-info">
						<span className="error-message">
							{ errors?.short_desc ?? '' }
						</span>
						<span>{ __( 'Max. 100 words', 'kubio' ) }</span>
					</div>
				</div>
			</div>
		);
	}
);

export { PageInfoStep };
