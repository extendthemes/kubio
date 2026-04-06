import { WithDataPathTypes, withComputedData } from '@kubio/core';
import { compose } from '@wordpress/compose';
import { useCallback } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { SelectControlWithPath } from '../../../../style-controls';

import { getBackendData } from '@kubio/utils';
import { BaseControl, Button } from '@wordpress/components';
import _ from 'lodash';
import { ControlNotice } from '../../../../notices';
import { FLUENT_BOOKING_PLUGIN_SLUG } from '../config';
import { useRecommendationPages } from '../hooks/use-recommendation-pages';
import { BasePluginControlWrapper } from './base-plugin-control-wrapper';

const FluentBookingControls = ( { computed, dataHelper, pluginData } ) => {
	const { itemsList = [] } = pluginData || {};
	const { recommendation } = computed;
	const { onInsertNewRecommendationPageIfNotExists } =
		useRecommendationPages();

	const hasForms = ! _.isEmpty( itemsList );

	const onChange = async ( newId ) => {
		await onChangeFluentForm( {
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
						label={ __( 'Calendar', 'kubio' ) }
						options={ itemsList }
						path={ 'recommendation.fluentBooking.id' }
						type={ WithDataPathTypes.ATTRIBUTE }
						onChange={ onChange }
						inlineLabel={ false }
						skipUnavailableSelectedValue={ true }
						placeholder={ __( 'Select a calendar', 'kubio' ) }
					/>
					<BaseControl className="kubio-recommendation-control__button-group">
						<Button
							className="kubio-recommendation-control__edit-design-button"
							isPrimary
							onClick={ onEditDesign }
						>
							{ __( 'Edit design', 'kubio' ) }
						</Button>

						<EditLink />
					</BaseControl>
				</>
			) }
		</>
	);
};
const EditLink = () => {
	const adminUrl = `${ getBackendData( 'admin_url' ) }/admin.php`;

	const editLink = adminUrl + `?page=fluent-booking#/calendars`;

	return (
		<Button
			href={ editLink }
			target="_blank"
			className={ 'w-100  justify-content-center' }
			isPrimary
		>
			{ __( 'Edit settings', 'kubio' ) }
		</Button>
	);
};
const useComputed = ( dataHelper ) => {
	return {
		linkType: dataHelper.getAttribute( 'linkType' ),
		recommendation: dataHelper.getAttribute( 'recommendation', {} ),
	};
};
const onChangeFluentForm = async ( {
	dataHelper,
	newId,
	onInsertNewRecommendationPageIfNotExists,
} ) => {
	dataHelper.setAttribute( 'recommendation.fluentBooking.id', newId );

	//while loading data we remove old page id in case the user clicks it
	dataHelper.setAttribute(
		'recommendation.fluentBooking.recommendationPageId',
		null
	);
	const recommendationPage = await onInsertNewRecommendationPageIfNotExists( {
		pluginSlug: FLUENT_BOOKING_PLUGIN_SLUG,
		formId: newId,
	} );
	dataHelper.setAttribute(
		'recommendation.fluentBooking.recommendationPageId',
		recommendationPage?.id
	);
};

const Component = compose( BasePluginControlWrapper, [
	withComputedData( useComputed ),
] )( FluentBookingControls );
export default Component;
export { onChangeFluentForm };
