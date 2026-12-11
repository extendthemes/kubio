import _, { get } from 'lodash';
import { searchImages } from '@kubio/ai';
import { findBlockByName, findAllBlocksByName } from '@kubio/utils';

const updateHeroImageVariantsData = async ( {
	heroBlock,
	setAiFrontPageHeroImageVariantsData,
} ) => {
	const imageData = {};
	//for bg image
	await getBlockBgImage( {
		imageData,
		block: heroBlock,
		imageDataPath: 'bgImage',
		styledComponent: 'outer',
	} );
	await getBlockBgSlideshow( {
		imageData,
		block: heroBlock,
		styledComponent: 'outer',
	} );
	await getImageBlock( {
		imageData,
		heroBlock,
	} );

	await getColumnBgImage( {
		imageData,
		heroBlock,
	} );

	if ( ! _.isEmpty( imageData ) ) {
		setAiFrontPageHeroImageVariantsData( imageData );
	} else {
		setAiFrontPageHeroImageVariantsData( null );
	}
};

const getBlockBgData = ( block, styledComponent ) => {
	const blockAttributes = get( block, [ 'attributes' ] );
	const blockBg = get( blockAttributes, [
		'kubio',
		'style',
		'descendants',
		styledComponent,
		'background',
	] );
	const blockBgType = get( blockBg, 'type' );

	return {
		blockAttributes,
		blockBg,
		blockBgType,
	};
};
const getBlockBgImage = async ( {
	imageData,
	block,
	imageDataPath = 'bgImage',
	styledComponent,
} ) => {
	const { blockAttributes, blockBg, blockBgType } = getBlockBgData(
		block,
		styledComponent
	);
	if ( blockBgType !== 'image' ) {
		return;
	}
	const heroBgImage = get( blockBg, [ 'image', '0', 'source', 'url' ] );
	const prompt = get( blockAttributes, [ 'kubioAI', 'imageTerms' ] );

	try {
		const images = await searchImages( {
			...commonSearchProps,
			search: prompt,
			initialImage: heroBgImage,
		} );
		const imgVariants = getVariantImages( images.items, heroBgImage );

		_.set( imageData, imageDataPath, {
			currentValue: heroBgImage,
			variants: imgVariants,
			clientId: block.clientId,
			blockName: block.name,
		} );

		prefetchVariationImages( imgVariants );
	} catch ( e ) {
		// eslint-disable-next-line no-console
		console.error( e );
	}
};
const getBlockBgSlideshow = async ( { imageData, block, styledComponent } ) => {
	const { blockAttributes, blockBg, blockBgType } = getBlockBgData(
		block,
		styledComponent
	);
	if ( blockBgType !== 'slideshow' ) {
		return;
	}
	const slides = get( blockBg, [ 'slideshow', 'slides' ], [] );

	const slidesUrls = slides.map( ( slide ) => slide?.url );
	const slideshowImage = _.get( slidesUrls, 0 );
	const prompt = get( blockAttributes, [ 'kubioAI', 'slideshowTerms', 0 ] );

	try {
		const images = await searchImages( {
			...commonSearchProps,
			search: prompt,
			initialImage: slideshowImage,
		} );
		const imgVariants = getVariantImages( images.items, slideshowImage );

		_.set( imageData, 'bgSlideshow', {
			currentValue: slidesUrls,
			variants: imgVariants,
			clientId: block.clientId,
			blockName: block.name,
		} );

		prefetchVariationImages( imgVariants );
	} catch ( e ) {
		// eslint-disable-next-line no-console
		console.error( e );
	}
};
const getImageBlock = async ( { imageData, heroBlock } ) => {
	const imageBlock = findBlockByName( heroBlock, 'kubio/image' );
	if ( ! imageBlock ) {
		return;
		//if no hero bg image and no image block available then do nothing
	}
	const imageUrl = get( imageBlock, [ 'attributes', 'url' ] );
	const prompt = get( imageBlock, [ 'attributes', 'kubioAI', 'imageTerms' ] );
	try {
		const images = await searchImages( {
			...commonSearchProps,
			search: prompt,
			initialImage: imageUrl,
		} );
		const imgVariants = getVariantImages( images.items, imageUrl );
		_.set( imageData, 'imageBlock', {
			currentValue: imageUrl,
			variants: imgVariants,
			clientId: imageBlock.clientId,
			blockName: imageBlock.name,
		} );

		prefetchVariationImages( imgVariants );
	} catch ( e ) {
		// eslint-disable-next-line no-console
		console.error( e );
	}
};

const getColumnBgImage = async ( { imageData, heroBlock } ) => {
	const blocks = findAllBlocksByName( heroBlock, 'kubio/column', [] );
	for ( let i = 0; i < blocks.length; i++ ) {
		const columnBlock = blocks[ i ];
		await getBlockBgImage( {
			imageData,
			block: columnBlock,
			imageDataPath: 'columnBgImage',
			styledComponent: 'inner',
		} );
	}
};

const getVariantImages = ( images, originalImage ) => {
	return images.filter( ( image ) => {
		return image.split( '?' )[ 0 ] !== originalImage.split( '?' )[ 0 ];
	} );
};
const commonSearchProps = {
	perPage: 11,
};
const prefetchVariationImages = ( images ) => {
	images.forEach( ( src ) => {
		const img = new window.Image();
		img.src = src;
	} );
};
export { updateHeroImageVariantsData };
