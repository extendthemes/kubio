import _ from 'lodash';
import { getIsValidUrl } from '@kubio/utils';
let cachedImages = [];

const initializeAiOnboardingCachedImagesByAnchor = ( initialData = [] ) => {
	if ( _.isEmpty( initialData ) ) {
		return;
	}
	cachedImages = initialData;
};

const getAiOnboardingCacheImageId = ( {
	anchor,
	blockPath = [],
	attributePath = [],
} ) => {
	if ( ! anchor || ! Array.isArray( blockPath ) ) {
		return null;
	}
	const blockPathString = blockPath.join( '_' );
	if ( _.isEmpty( attributePath ) || ! Array.isArray( attributePath ) ) {
		attributePath = [];
	}
	const attributePathString = attributePath.join( '_' );

	const id = `${ anchor }_${ blockPathString }_${ attributePathString }`;
	return id;
};
const getAiOnboardingCachedImageUrl = async ( {
	anchor,
	blockPath,
	attributePath,
} ) => {
	const foundElement = getAiOnboardingCachedImage( {
		anchor,
		blockPath,
		attributePath,
	} );
	if ( ! foundElement ) {
		return null;
	}
	const url = foundElement?.url;
	let allImagesAreValid = true;
	//you can have multiple urls. For example in gallery. If one is invalid invalidate the cache so there will be a new
	//query to find new images. For example if you have two rows of 3 images each and one image is invalid then one row
	//will have one missing image and it will look bad. Better to search for new ai images than to have preselected imaged
	//with one missing
	if ( Array.isArray( url ) ) {
		for ( const urlItem of url ) {
			const isValidUrl = await getIsValidUrl( urlItem );
			if ( ! isValidUrl ) {
				allImagesAreValid = false;
			}
		}

		return allImagesAreValid ? url : null;
	}

	//check to see if the url is still valid. Maybe the old image got deleted
	const isValidUrl = await getIsValidUrl( url );
	if ( isValidUrl ) {
		return url;
	}
	return null;
};

const getAiOnboardingCachedImage = ( { anchor, blockPath, attributePath } ) => {
	if ( ! anchor ) {
		return null;
	}

	const id = getAiOnboardingCacheImageId( {
		anchor,
		blockPath,
		attributePath,
	} );

	const foundElement = _.find( cachedImages, ( imageItem ) => {
		return imageItem.id === id;
	} );
	if ( ! foundElement ) {
		return null;
	}

	return foundElement;
};

const setAiOnboardingCachedImage = ( {
	anchor,
	blockPath,
	attributePath,
	url,
	sectionCategory,
} = {} ) => {
	//attributePath and sectionCategory is optional
	if ( ! anchor || ! Array.isArray( blockPath ) || ! url ) {
		return null;
	}
	const id = getAiOnboardingCacheImageId( {
		anchor,
		blockPath,
		attributePath,
	} );
	//remove old value if it saved. For example if a image is not available anymore we'll update it
	cachedImages = cachedImages.filter( ( imageItem ) => {
		return imageItem.id !== id;
	} );

	const newElement = {
		anchor,
		sectionCategory,
		blockPath,
		attributePath,
		url,
		id,
	};

	cachedImages.push( newElement );
};

const getAiOnboardingAllCachedImages = () => {
	return cachedImages;
};

export {
	initializeAiOnboardingCachedImagesByAnchor,
	getAiOnboardingCachedImage,
	getAiOnboardingAllCachedImages,
	setAiOnboardingCachedImage,
	getAiOnboardingCachedImageUrl,
};
