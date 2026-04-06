import { getBackendData } from '@kubio/utils';

const getIsGuestAiGeneratedSitesEditor = () => {
	const isGuestAiGeneratedSitesEditor = getBackendData(
		'kubio_is_ai_site_editor'
	);
	return isGuestAiGeneratedSitesEditor;
};

const getIsValidUrlForGeneratedSitesEditor = ( url ) => {
	if ( ! url ) {
		return true;
	}
	if (
		url?.includes( 'images.pexels.com' ) ||
		url?.includes( 'kubiobuilder.com' )
	) {
		return true;
	}

	return false;
};
const addImageSizeDataToPexelsUrl = ( { url, width, height } ) => {
	const urlObj = new URL( url );
	urlObj.searchParams.set( 'w', width );
	urlObj.searchParams.set( 'h', height );
	urlObj.searchParams.delete( 'dpr' );
	urlObj.searchParams.set( 'fit', 'crop' ); // Ensures cropping instead of just resizing
	return urlObj.toString();
};
const getImportDesignIndexWithConversion = () => {
	const importDesignIndex = getBackendData( 'importDesignIndex' );

	//because the customizer null is identical with the first front page index we treat them as one so we convert the
	//customizer flow to the first front page
	const convertedImportedDesignIndex =
		importDesignIndex !== null ? importDesignIndex : 1;

	return convertedImportedDesignIndex;
};

const getLoadedImgTagForUrl = async ( url ) => {
	const imgPromise = new Promise( ( resolve, reject ) => {
		const img = new Image();

		img.onload = () => {
			resolve( img );
		};

		img.onerror = () => resolve( null );

		img.src = url;
	} );
	const img = await imgPromise;
	return img;
};

const getImageSizeIsNotOverFullHd = async ( url ) => {
	const img = await getLoadedImgTagForUrl( url );
	if ( ! img ) {
		return true;
	}
	const { naturalWidth: w, naturalHeight: h } = img;

	const imageSizeIsNotOverFullHd = w <= 2000 && h <= 2000;

	return imageSizeIsNotOverFullHd;
};

const isGuestAiGeneratedSitesEditor = getIsGuestAiGeneratedSitesEditor();

export {
	isGuestAiGeneratedSitesEditor,
	getIsValidUrlForGeneratedSitesEditor,
	getImportDesignIndexWithConversion,
	getImageSizeIsNotOverFullHd,
	getLoadedImgTagForUrl,
	addImageSizeDataToPexelsUrl,
};
