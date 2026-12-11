const MAX_WIDTH = 1024;
const MAX_HEIGHT = 1024;

const MIN_WIDTH = 512;
const MIN_HEIGHT = 512;

const getImageSize = async ( url ) => {
	// eslint-disable-next-line no-undef
	const img = new Image();
	img.src = url;
	await img.decode();

	return img;
};

const getImageOrientation = async ( url ) => {
	if ( ! url ) {
		return 'landscape';
	}

	const img = await getImageSize( url );
	const ratio = img.width / img.height;
	switch ( true ) {
		case ratio === 1:
			return 'square';
		case ratio > 1:
			return 'landscape';
		case ratio < 1:
			return 'portrait';
	}

	return 'original';
};

const getImageAspectRatio = async ( url ) => {
	const img = await getImageSize( url );
	return img.width / img.height;
};

const normalizeDimension = ( dimension ) => {
	return Math.ceil( dimension / 64 ) * 64;
};

const calculateNewImageSize = ( width, height ) => {
	const _width = normalizeDimension( width );
	const _height = normalizeDimension( height );

	let normalizedWidth = 0;
	let normalizedHeight = 0;

	if ( _width >= _height ) {
		const aspect = _height / _width;
		normalizedWidth = Math.min( MAX_WIDTH, _width );
		normalizedHeight = normalizeDimension( normalizedWidth * aspect );
	} else {
		const aspect = _width / _height;
		normalizedHeight = Math.min( MAX_HEIGHT, _height );
		normalizedWidth = normalizeDimension( normalizedHeight * aspect );
	}

	return [ normalizedWidth, normalizedHeight ];
};

const calculateAutoSampleSize = ( width, height ) => {
	const _width = normalizeDimension( width );
	const _height = normalizeDimension( height );
	return [ _width, _height ];
};

const calculateSampleSizeByAspect = ( width, height, aspect ) => {
	const _width = normalizeDimension( width );
	const _height = normalizeDimension( height );

	let normalizedWidth = 0;
	let normalizedHeight = 0;

	if ( _width <= _height ) {
		normalizedHeight = MIN_HEIGHT;
		normalizedWidth = normalizeDimension( normalizedHeight * aspect );
	} else {
		normalizedWidth = MIN_WIDTH;
		normalizedHeight = normalizeDimension( normalizedWidth * aspect );
	}

	return [ normalizedWidth, normalizedHeight ];
};
const calculateSampleSizeByAspectPortrait = ( width, height, aspect ) => {
	const dimensions = calculateSampleSizeByAspect( width, height, aspect );
	if ( dimensions[ 0 ] < MIN_WIDTH ) {
		const offset = MIN_WIDTH - dimensions[ 0 ];
		dimensions[ 0 ] = MIN_WIDTH;
		dimensions[ 1 ] = normalizeDimension( MIN_WIDTH + offset );
	}

	return dimensions;
};

const calculateSampleSize = ( width, height, aspectRatio ) => {
	switch ( aspectRatio ) {
		case 'auto':
			return calculateAutoSampleSize( width, height );
		case '4/3':
			return calculateSampleSizeByAspect( width, height, 4 / 3 );
		case '3/4':
			return calculateSampleSizeByAspectPortrait( width, height, 3 / 4 );
		case '3/2':
			return calculateSampleSizeByAspect( width, height, 3 / 2 );
		case '16/9':
			return calculateSampleSizeByAspect( width, height, 16 / 9 );
		case '9/16':
			return calculateSampleSizeByAspectPortrait( width, height, 9 / 16 );
		case 1:
		default:
			return [ MIN_WIDTH, MIN_WIDTH ];
	}
};

const calculateCanvasSizeByAspect = ( aspect ) => {
	return calculateSampleSize( MIN_WIDTH, MIN_HEIGHT, aspect );
};

export const generatePlaceholderImage = ( width, height, opacity = 0 ) => {
	const canvas = document.createElement( 'canvas' );
	canvas.width = width;
	canvas.height = height;

	const ctx = canvas.getContext( '2d' );
	ctx.fillStyle = 'rgba(244, 244, 247, ' + opacity + ')';
	ctx.fillRect( 0, 0, width, height );

	const img = new window.Image( width, height );
	img.src = canvas.toDataURL();

	return img.src;
};

export {
	getImageSize,
	calculateNewImageSize,
	MIN_WIDTH,
	MIN_HEIGHT,
	calculateSampleSize,
	calculateAutoSampleSize,
	calculateCanvasSizeByAspect,
	getImageAspectRatio,
	getImageOrientation,
};
