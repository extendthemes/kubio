import { useSelect } from '@wordpress/data';
import _ from 'lodash';
import { useMemo } from '@wordpress/element';

const useSiteUrl = () => {
	const { siteUrl } = useSelect( ( select ) => {
		const { getSettings = _.noop } = select( 'kubio/edit-site' );

		const { siteUrl } = getSettings() || {};
		return { siteUrl };
	}, [] );

	return siteUrl;
};

const useThirdPartyUrl = ( targetUrl ) => {
	const siteUrl = useSiteUrl();

	const thirdPartyUrl = useMemo( () => {
		try {
			const adminUrl = new URL( `${ siteUrl }wp-admin/admin.php` );

			const adminUrlParams = adminUrl.searchParams;
			adminUrlParams.append( 'page', 'kubio' );
			adminUrlParams.append( 'pageURL', targetUrl );

			return adminUrl.toString();
		} catch ( e ) {
			return null;
		}
	}, [ targetUrl ] );
	return thirdPartyUrl;
};

export { useThirdPartyUrl, useSiteUrl };
