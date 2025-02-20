import apiFetch from '@wordpress/api-fetch';
import { addQueryArgs } from '@wordpress/url';

export const importFreshSite = async ( args = {} ) => {
	await apiFetch( {
		path: addQueryArgs(
			'kubio/v1/3rd_party_themes/import_fresh_site',
			args
		),
	} );
};
