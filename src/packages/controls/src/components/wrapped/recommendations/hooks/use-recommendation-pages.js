import { resolveSelect, useDispatch } from '@wordpress/data';
import apiFetch from '@wordpress/api-fetch';
import { addQueryArgs } from '@wordpress/url';
import { parse, serialize } from '@wordpress/blocks';
import { findBlockByName, refreshBlockStyleRefs } from '@kubio/utils';
import _ from 'lodash';
import {
	CONTACT_FORM_PLUGIN_SLUG,
	FLUENT_BOOKING_PLUGIN_SLUG,
} from '../config';

const RECOMMENDATION_PAGE_POST_TYPE = 'kubio_recommend_page';

const useRecommendationPages = () => {
	const { getEntityRecords } = resolveSelect( 'core' );
	const { saveEntityRecord } = useDispatch( 'core' );
	const getRecommendationPages = async () => {
		const recommendationsPages = await getEntityRecords(
			'postType',
			RECOMMENDATION_PAGE_POST_TYPE,
			{
				per_page: -1,
			}
		);

		return recommendationsPages || [];
	};

	const getRecommendationPageByParams = async ( { pluginSlug, formId } ) => {
		const pages = await getRecommendationPages();
		return pages.find( ( page ) => {
			const meta = page?.meta;
			return (
				meta?.plugin_form_id === formId &&
				meta?.plugin_slug === pluginSlug
			);
		} );
	};

	const updateContentForContactForm = ( { blocks, formId } ) => {
		const contactBlock = findBlockByName( blocks, 'kubio/contact' );
		if ( ! contactBlock ) {
			return null;
		}
		const shortcode = `[contact-form-7 id="${ formId }"]`;

		//weird bug where if is set as int it gets removed. Why wordpress wny not convert
		_.set( contactBlock, 'attributes.formId', formId + '' );
		_.set( contactBlock, 'attributes.shortcode', shortcode );
		return true;
	};
	const updateContentForFluentBooking = ( { blocks, formId } ) => {
		const shortcodeBlock = findBlockByName( blocks, 'kubio/shortcode' );
		if ( ! shortcodeBlock ) {
			return null;
		}
		const shortcode = `[fluent_booking id="${ formId }"]`;
		_.set( shortcodeBlock, 'attributes.shortcode', shortcode );

		return true;
	};

	const onUpdateContentByPlugin = ( { pluginSlug, formId, blocks } ) => {
		switch ( pluginSlug ) {
			case CONTACT_FORM_PLUGIN_SLUG:
				return updateContentForContactForm( { blocks, formId } );

			case FLUENT_BOOKING_PLUGIN_SLUG:
				return updateContentForFluentBooking( { blocks, formId } );
		}

		return null;
	};
	const getDefaultContentByPlugin = async ( { pluginSlug, formId } ) => {
		let content = null;
		try {
			const response = await apiFetch( {
				path: addQueryArgs(
					'/kubio/v1/get-recommendation-page-content-by-plugin',
					{
						pluginSlug,
					}
				),
			} );
			content = response?.data;
		} catch ( e ) {
			// eslint-disable-next-line no-console
			console.error( e );
		}
		if ( ! content ) {
			return null;
		}
		let blocks = parse( content );

		blocks = blocks.map( ( block ) => refreshBlockStyleRefs( block ) );

		const success = onUpdateContentByPlugin( {
			blocks,
			pluginSlug,
			formId,
		} );
		if ( ! success ) {
			return null;
		}
		return serialize( blocks );
	};
	const onInsertNewRecommendationPage = async ( { pluginSlug, formId } ) => {
		const content = await getDefaultContentByPlugin( {
			pluginSlug,
			formId,
		} );
		if ( ! content ) {
			return null;
		}
		const newRecord = await saveEntityRecord(
			'postType',
			RECOMMENDATION_PAGE_POST_TYPE,
			{
				title: 'New Recommendation Popup',
				content,
				status: 'publish',
				meta: {
					plugin_slug: pluginSlug,
					plugin_form_id: formId,
				},
			}
		);

		return newRecord;
	};

	const onInsertNewRecommendationPageIfNotExists = async ( {
		pluginSlug,
		formId,
	} ) => {
		const currentEntity = await getRecommendationPageByParams( {
			pluginSlug,
			formId,
		} );

		if ( currentEntity ) {
			return currentEntity;
		}

		return onInsertNewRecommendationPage( { pluginSlug, formId } );
	};

	return {
		getRecommendationPages,
		getRecommendationPageByParams,
		onInsertNewRecommendationPageIfNotExists,
		onInsertNewRecommendationPage,
	};
};

export { useRecommendationPages };
