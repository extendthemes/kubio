import apiFetch from '@wordpress/api-fetch';
import { addQueryArgs } from '@wordpress/url';

export const setupClickPromoPopupTriggers = async (
	newId,
	identifier = null
) => {
	try {
		await apiFetch( {
			path: addQueryArgs( '/kubio/v1/setup_click_promo_popup_triggers' ),
			method: 'POST',
			data: {
				popupId: newId,
				identifier,
			},
		} );
	} catch ( e ) {
		console.error( e );
	}
};
