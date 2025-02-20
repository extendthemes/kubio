import { useSelect, useDispatch } from '@wordpress/data';
import useGlobalAlternateLogo from './use-global-alternate-logo';
import { defaultAssetURL, convertHtmlEntitiesToString } from '@kubio/utils';
import { useCallback } from '@wordpress/element';

//There is a bug with saveEntityRecord if you save multiple values into root site. https://mantis.iconvert.pro/view.php?id=51491
//In the backend the data is saved ok but in the frontend you see old data. As a workaround save locally these changes
let siteLogoId = null;

const useSiteLogoImages = () => {
	const {
		alternateLogo: alternateLogoImage,
		setAlternateLogo: setAlternateLogoImage,
	} = useGlobalAlternateLogo();

	const { logoImage, title } = useSelect(
		( select ) => {
			const siteSettings = select( 'core' ).getEditedEntityRecord(
				'root',
				'site'
			);

			// look for both site_logo and sitelogo options. Seems that site_logo is a newer prop
			const siteLogo =
				siteLogoId || siteSettings?.site_logo || siteSettings?.sitelogo;

			const mediaItem =
				siteLogo &&
				select( 'core' ).getEntityRecord( 'root', 'media', siteLogo );
			return {
				logoImage:
					mediaItem?.source_url ||
					defaultAssetURL( '/logo-fallback.png' ),
				title: siteSettings?.title,
			};
		},
		[ siteLogoId ]
	);

	const { editEntityRecord } = useDispatch( 'core' );

	const setLogoImage = useCallback(
		( newValue ) => {
			siteLogoId = parseInt( newValue ) ?? undefined;
			editEntityRecord( 'root', 'site', undefined, {
				site_logo: siteLogoId,
			} );
		},
		[ editEntityRecord ]
	);

	return {
		title: convertHtmlEntitiesToString( title ),
		logoImage,
		alternateLogoImage:
			alternateLogoImage ||
			logoImage ||
			defaultAssetURL( '/logo-fallback.png' ),
		setLogoImage,
		setAlternateLogoImage,
		rawAlternateLogoImage: alternateLogoImage,
	};
};

export default useSiteLogoImages;
