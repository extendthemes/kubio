import { WithDataPathTypes, withComputedData } from '@kubio/core';
import { getBackendData } from '@kubio/utils';
import { BaseControl, Button } from '@wordpress/components';
import { compose } from '@wordpress/compose';
import { __ } from '@wordpress/i18n';
import { addQueryArgs } from '@wordpress/url';
import _ from 'lodash';
import { ControlNotice } from '../../../../notices';
import { SelectControlWithPath } from '../../../../style-controls';
import { BasePluginControlWrapper } from './base-plugin-control-wrapper';

const NewsletterControls = ( { computed, pluginData } ) => {
	const { itemsList } = pluginData || {};
	const { recommendation } = computed;
	const newsletterId = recommendation?.newsletter?.id;

	const hasForms = ! _.isEmpty( itemsList );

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
						label={ __( 'Email capture form', 'kubio' ) }
						options={ itemsList }
						path={ 'recommendation.newsletter.id' }
						type={ WithDataPathTypes.ATTRIBUTE }
						inlineLabel={ false }
						skipUnavailableSelectedValue={ true }
					/>

					<BaseControl className="kubio-recommendation-control__button-group">
						<EditDesignLink newsletterId={ newsletterId } />
						<EditSettingsLink newsletterId={ newsletterId } />
					</BaseControl>
				</>
			) }
		</>
	);
};
const EditDesignLink = ( { newsletterId } ) => {
	const adminUrl = `${ getBackendData( 'admin_url' ) }/admin.php`;

	let editLink = addQueryArgs( adminUrl, {
		page: 'iconvertpr-editor',
		postId: newsletterId,
		postType: 'cs-promo-popups',
	} );

	if ( ! newsletterId ) {
		editLink = addQueryArgs( adminUrl, {
			page: 'iconvertpr-promoter',
		} );
	}
	return (
		<Button
			href={ editLink }
			target="_blank"
			className={ 'kubio-recommendation-control__edit-design-button' }
			variant="secondary"
		>
			{ __( 'Edit design', 'kubio' ) }
		</Button>
	);
};
const EditSettingsLink = ( { newsletterId } ) => {
	const adminUrl = `${ getBackendData( 'admin_url' ) }/admin.php`;

	let editLink = addQueryArgs( adminUrl, {
		page: 'iconvertpr-promoter',
		post_id: newsletterId,
		route: 'promo.edit',
	} );

	if ( ! newsletterId ) {
		editLink = addQueryArgs( adminUrl, {
			page: 'iconvertpr-promoter',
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

const onPromoPopupFormChange = async ( { dataHelper, newId } ) => {
	dataHelper.setAttribute( 'recommendation.newsletter', {
		id: newId,
	} );
};
const Component = compose( BasePluginControlWrapper, [
	withComputedData( useComputed ),
] )( NewsletterControls );

export default Component;
export { onPromoPopupFormChange };
