import { useKubioNotices } from '@kubio/core';
import { __ } from '@wordpress/i18n';
import apiFetch from '@wordpress/api-fetch';
import { useGetContentForSave } from './use-get-content-for-save';
import { useState } from '@wordpress/element';

let isSaving = false;
const useOnSave = ( {
	currentTheme,
	industry,
	language,
	importDesignIndex,
	onClose,
	saveForAllThemesWithCurrentStyle,
	currentImportDesignConfig,
} ) => {
	const { createErrorNotice, createSuccessNotice } = useKubioNotices();
	const [ isBusy, setIsBusy ] = useState( false );
	const { getContentForSave } = useGetContentForSave( {
		saveForAllThemesWithCurrentStyle,
		currentImportDesignConfig,
		importDesignIndex,
	} );

	const onSave = async () => {
		if ( isSaving ) {
			return;
		}
		setIsBusy( true );
		isSaving = true;

		const content = await getContentForSave();
		if ( ! content ) {
			createErrorNotice(
				__( 'Content was invalid, try again or contact a dev', 'kubio' )
			);
			isSaving = false;
			setIsBusy( false );
			onClose();
			return;
		}

		const params = {
			theme: currentTheme,
			industry,
			language,
			importDesignIndex,
			content: JSON.stringify( content ),
		};
		try {
			const endpointByTheme =
				'/kubio/v1/update-generated-ai-site-content';
			const endpointByStyle =
				'/kubio/v1/update-generated-ai-site-content-by-style';
			const endpoint = saveForAllThemesWithCurrentStyle
				? endpointByStyle
				: endpointByTheme;
			const result = await apiFetch( {
				path: endpoint,
				method: 'POST',
				data: {
					params,
				},
			} );
			if ( result?.success ) {
				createSuccessNotice( __( 'Updated generated site', 'kubio' ) );
			} else {
				createErrorNotice(
					__( 'Could not save generated site', 'kubio' )
				);
			}
		} catch ( e ) {
			createErrorNotice( __( 'Could not save generated site', 'kubio' ) );
			// eslint-disable-next-line no-console
			console.error( e );
		} finally {
			isSaving = false;
			setIsBusy( false );
			onClose();
		}
	};

	return {
		onSave,
		isBusy,
	};
};

export { useOnSave };
