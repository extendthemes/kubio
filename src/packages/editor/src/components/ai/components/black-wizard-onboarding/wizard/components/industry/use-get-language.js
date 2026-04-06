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
			let newLanguage = adminLanguageInList ? adminLanguage : 'en_US';
			const baseLanguage = newLanguage.split( '_' )[ 0 ];
			switch ( baseLanguage ) {
				//don't care for language variations use one for all to generate fewer items
				case 'en':
					newLanguage = 'en_US';
					break;
				case 'es':
					newLanguage = 'es_ES';
					break;
				case 'fr':
					newLanguage = 'fr_FR';
					break;
				case 'pt':
					newLanguage = 'pt_BR';
					break;
				case 'zh':
					newLanguage = 'zh_CN';
					break;
			}

			onUpdateWebsiteLanguage( newLanguage );
		}
	}, [] );
	return {
		websiteLanguage,
		onUpdateWebsiteLanguage,
	};
};

export { useGetLanguage };
