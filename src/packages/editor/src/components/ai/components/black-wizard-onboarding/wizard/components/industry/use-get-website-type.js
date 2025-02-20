import { useEffect } from '@wordpress/element';

const useGetWebsiteType = ( {
	getSiteContextValue,
	updateLocalAIDataPath,
} ) => {
	const websiteType = getSiteContextValue( 'structure_type', null );
	useEffect( () => {
		const initialValues = [
			websiteType === null
				? [ 'siteContext.structure_type', 'multi-page' ]
				: null,
		].filter( Boolean );

		if ( initialValues.length ) {
			updateLocalAIDataPath( initialValues );
		}
	}, [] );

	return {
		websiteType,
	};
};

export { useGetWebsiteType };
