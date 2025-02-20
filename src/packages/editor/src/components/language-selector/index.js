import apiFetch from '@wordpress/api-fetch';
import { RawHTML, useEffect, useState } from '@wordpress/element';
import { useGlobalDataSetting } from '@kubio/global-data';
import { getBackendData } from '@kubio/utils';

const Multilanguage = () => {
	const [ content, setContent ] = useState( '' );
	const hasTranslator = getBackendData( 'multilanguage.hasTranslator' );

	useEffect( () => {
		getContent()
			.then( ( data ) => setContent( data.content ) )
			.catch( ( err ) => console.log( err.message ) );
	}, [] );

	const getContent = async () => {
		const data = await apiFetch( {
			path: '/kubio/v1/get-language-selector-html',
			method: 'GET',
		} );

		return data;
	};

	return (
		<>
			{ hasTranslator && (
				<RawHTML className={ '--is-editor' }>{ content }</RawHTML>
			) }
		</>
	);
};

export default Multilanguage;
