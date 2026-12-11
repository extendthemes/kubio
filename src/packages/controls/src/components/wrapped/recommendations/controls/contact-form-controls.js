import { WithDataPathTypes, withComputedData } from '@kubio/core';
import { getBackendData } from '@kubio/utils';
import { BaseControl, Button } from '@wordpress/components';
import { compose } from '@wordpress/compose';
import { useCallback } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { addQueryArgs } from '@wordpress/url';
import _ from 'lodash';
import { ControlNotice } from '../../../../notices';
import { SelectControlWithPath } from '../../../../style-controls';
import { CONTACT_FORM_PLUGIN_SLUG } from '../config';
import { useRecommendationPages } from '../hooks/use-recommendation-pages';
import { BasePluginControlWrapper } from './base-plugin-control-wrapper';

const ContactFormControls = ( { computed, dataHelper, pluginData } ) => {
	const { itemsList = [] } = pluginData || {};

	const { recommendation } = computed;
	const contactFormId = recommendation?.contactForm?.id;

	const hasForms = ! _.isEmpty( itemsList );
	const { onInsertNewRecommendationPageIfNotExists } =
		useRecommendationPages();

	const onChange = async ( newId ) => {
		await onChangeContactForm( {
			newId,
			dataHelper,
			onInsertNewRecommendationPageIfNotExists,
		} );
	};

	const onEditDesign = useCallback( () => {
		dataHelper.setSessionProp( 'viewRecommendationPage', true );
	}, [ dataHelper ] );

	return (
		<>
			{ ! hasForms && (
				<ControlNotice
					content={ __( 'No forms. Please create a form', 'kubio' ) }
				/>
			) }
			{ hasForms && (
				<>
					<SelectControlWithPath
						label={ __( 'Contact form', 'kubio' ) }
						options={ itemsList }
						path={ 'recommendation.contactForm.id' }
						type={ WithDataPathTypes.ATTRIBUTE }
						onChange={ onChange }
						inlineLabel={ false }
						skipUnavailableSelectedValue={ true }
						placeholder={ __( 'Select a form', 'kubio' ) }
					/>
					<BaseControl className="kubio-recommendation-control__button-group">
						<Button
							className="kubio-recommendation-control__edit-design-button"
							variant="secondary"
							onClick={ onEditDesign }
						>
							{ __( 'Edit design', 'kubio' ) }
						</Button>
						<EditLink contactFormId={ contactFormId } />
					</BaseControl>
				</>
			) }
		</>
	);
};

const onChangeContactForm = async ( {
	dataHelper,
	newId,
	onInsertNewRecommendationPageIfNotExists,
} ) => {
	dataHelper.setAttribute( 'recommendation.contactForm.id', newId );
	dataHelper.setAttribute(
		'recommendation.contactForm.recommendationPageId',
		null
	);
	const recommendationPage = await onInsertNewRecommendationPageIfNotExists( {
		pluginSlug: CONTACT_FORM_PLUGIN_SLUG,
		formId: newId,
	} );
	dataHelper.setAttribute(
		'recommendation.contactForm.recommendationPageId',
		recommendationPage?.id
	);
};
const EditLink = ( { contactFormId } ) => {
	const adminUrl = `${ getBackendData( 'admin_url' ) }/admin.php`;

	let editLink = addQueryArgs( adminUrl, {
		page: 'wpcf7',
		post: contactFormId,
		action: 'edit',
	} );

	//if not form is present go to the generic plugin page
	if ( ! contactFormId ) {
		editLink = addQueryArgs( adminUrl, {
			page: 'wpcf7',
		} );
	}
	return (
		<Button
			href={ editLink }
			target="_blank"
			className={ 'w-100  justify-content-center' }
			variant="secondary"
		>
			{ __( 'Edit settings', 'kubio' ) }
		</Button>
	);
};
const useComputed = ( dataHelper ) => {
	return {
		recommendation: dataHelper.getAttribute( 'recommendation', {} ),
	};
};

const Component = compose( BasePluginControlWrapper, [
	withComputedData( useComputed ),
] )( ContactFormControls );
export { onChangeContactForm };
export default Component;
