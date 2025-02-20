import { getBackendData } from '@kubio/utils';
import { useState, useEffect, useMemo } from '@wordpress/element';
import { getContentLanguages } from '@kubio/ai';
import _ from 'lodash';

const useGetLanguage = ( { getSiteContextValue, updateLocalAIDataPath } ) => {
	const websiteLanguage = getSiteContextValue( 'language', null );
	const onUpdateWebsiteLanguage = ( nextValue ) => {
		updateLocalAIDataPath( 'siteContext.language', nextValue );
	};
	const languageOptions = useMemo( () => {
		const availableLanguages = _.map(
			getContentLanguages(),
			( label, value ) => ( {
				label,
				value,
			} )
		);

		return availableLanguages;
	}, [] );
	useEffect( () => {
		if ( ! websiteLanguage ) {
			const adminLanguage = getBackendData( 'adminLanguage' );
			const adminLanguageInList = languageOptions.find( ( option ) => {
				return option.value === adminLanguage;
			} );
			const newLanguage = adminLanguageInList ? adminLanguage : 'en_US';
			onUpdateWebsiteLanguage( newLanguage );
		}
	}, [] );
	return {
		websiteLanguage,
		onUpdateWebsiteLanguage,
	};
};

export { useGetLanguage };
