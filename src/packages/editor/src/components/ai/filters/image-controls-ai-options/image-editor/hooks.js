import { useAIServiceInfo } from '@kubio/ai';
import { useRef, useState } from '@wordpress/element';
import { EDITOR_SECTIONS, EDITOR_TABS } from './image-editor-data';
import { getBackendData } from '@kubio/utils';

const BASE_WIDTH = 1024;
const BASE_HEIGHT = 1024;
// structure
/**
 * [{
 *	filename: name,
 * isVariation: false | filename
 * }]
 */

const useImageEditorData = (
	originalImage = '',
	initialPrompt = '',
	onSelectImage,
	onClose
) => {
	const showFreeImagesTab = getBackendData( 'showFreeImagesTab' );

	//if the free images logic is enabled we don't show the ai tabs with free iamges
	const [ editorSection, setEditorSection ] = useState(
		showFreeImagesTab
			? EDITOR_SECTIONS.generate
			: EDITOR_SECTIONS.imageSearch
	);
	const [ editorTab, setEditorTab ] = useState(
		showFreeImagesTab
			? EDITOR_TABS.imageGenerate.slug
			: EDITOR_TABS.imageSearch.slug
	);
	const [ imagePrompt, setImagePrompt ] = useState( '' );
	const [ isGenerating, setIsGenerating ] = useState( false );
	const [ initialImage, setInitialImage ] = useState( originalImage );
	const [ currentSelectedImage, setCurrentSelectedImage ] = useState();
	const [ generatedImages, setGeneratedImages ] = useState( [] );
	const onSelectImageAction = ( image, prompt = '', id = 0 ) => {
		onSelectImage( image, prompt, id );
		onClose();
	};
	const [ numberOfImages, setNumberOfImages ] = useState( 1 );
	const [ aspectRatio, setAspectRatio ] = useState( '1024x1024' );
	const [ imageStyle, setImageStyle ] = useState( '' );
	const [ imageType, setImageType ] = useState( 'photographic' );
	const [ imageSize, setImageSize ] = useState( [ BASE_WIDTH, BASE_HEIGHT ] );
	const initialPromptText = useRef( initialPrompt );
	const [ isInitialSearch, setIsInitialSearch ] = useState( false );
	const closeModal = onClose;

	const [ aiInfo ] = useAIServiceInfo();

	const { aiImageCost: aiCreditsPerImageCost = 150 } = aiInfo;

	const editImageAction = ( image ) => {
		setCurrentSelectedImage( image );
		setEditorSection( EDITOR_SECTIONS.edit );
	};

	const viewImageAction = ( image ) => {
		setCurrentSelectedImage( image );
		setEditorSection( EDITOR_SECTIONS.view );
	};

	const backToSection = ( section ) => {
		setEditorSection( section );
	};

	const findImageIndex = ( image, key = 'filename' ) => {
		return generatedImages.findIndex( ( img ) => img[ key ] === image );
	};

	const addImage = (
		filename,
		options = { isVariation: false, isVersion: false }
	) => {
		return {
			filename,
			...options,
		};
	};

	const addImageVariations = ( filename, variations ) => {
		const imageArray = generatedImages;
		variations.forEach( ( elem ) => {
			imageArray.push( addImage( elem, { isVariation: filename } ) );
		} );

		return imageArray;
	};

	const getImageVariations = () => {
		return generatedImages.filter(
			( elem ) => elem.isVariation === currentSelectedImage.filename
		);
	};

	const addImageVersion = ( version ) => {
		const imageArray = generatedImages;
		const newImage = addImage( version, {
			isVersion: currentSelectedImage.filename,
		} );
		imageArray.push( newImage );

		const images = { newImage, currentImage: currentSelectedImage };
		setGeneratedImages( imageArray );
		setCurrentSelectedImage( newImage );
		return images;
	};

	const getPreviousImageVersion = () => {
		const image = generatedImages.find(
			( elem ) => elem.filename === currentSelectedImage.filename
		);

		if ( image ) {
			const parentImage = generatedImages.find(
				( elem ) => elem.filename === image.isVersion
			);
			if ( parentImage ) {
				setCurrentSelectedImage( parentImage );
			}
		}
	};

	const saveGeneratedImages = ( images ) => {
		const imageArray = generatedImages;

		images.forEach( ( img ) => {
			imageArray.push( addImage( img ) );
		} );

		setGeneratedImages( imageArray );
	};

	const prevImageAction = ( image ) => {
		const index = findImageIndex( image );
		if ( index !== -1 ) {
			// go to last
			if ( index === 0 ) {
				setCurrentSelectedImage(
					generatedImages[ generatedImages.length - 1 ]
				);
			} else {
				setCurrentSelectedImage( generatedImages[ index - 1 ] );
			}
		}
	};

	const nextImageAction = ( image ) => {
		const index = findImageIndex( image );
		if ( index !== -1 ) {
			// go to first
			if ( index === generatedImages.length - 1 ) {
				setCurrentSelectedImage( generatedImages[ 0 ] );
			} else {
				setCurrentSelectedImage( generatedImages[ index + 1 ] );
			}
		}
	};

	const replaceWithEditedImage = ( image ) => {
		const index = findImageIndex( currentSelectedImage.filename );
		if ( index > -1 ) {
			const img = generatedImages[ index ];
			img.filename = image;

			setCurrentSelectedImage( img );
			setGeneratedImages( ( prev ) => {
				prev[ index ] = img;
				return [ ...prev ];
			} );
		}
	};

	const saveNewImage = ( image ) => {
		const newImage = addImage( image );
		setGeneratedImages( ( prev ) => {
			return [ ...prev, newImage ];
		} );

		return newImage;
	};

	const setImageSizeFromOptions = ( value ) => {
		const sizes = value.split( 'x' );
		setImageSize( [ sizes[ 0 ], sizes[ 1 ] ] );
	};

	const context = {
		editorSection,
		setEditorSection,
		imagePrompt,
		setImagePrompt,
		isGenerating,
		setIsGenerating,
		initialImage,
		setInitialImage,
		generatedImages,
		setGeneratedImages,
		onSelectImageAction,
		editImageAction,
		viewImageAction,
		currentSelectedImage,
		setCurrentSelectedImage,
		backToSection,
		prevImageAction,
		nextImageAction,
		aspectRatio,
		setAspectRatio,
		imageStyle,
		setImageStyle,
		imageSize,
		setImageSize,
		numberOfImages,
		setNumberOfImages,
		replaceWithEditedImage,
		saveGeneratedImages,
		addImageVariations,
		getImageVariations,
		saveNewImage,
		imageType,
		setImageType,
		editorTab,
		setEditorTab,
		setImageSizeFromOptions,
		addImageVersion,
		getPreviousImageVersion,
		closeModal,

		initialPromptText,
		isInitialSearch,
		setIsInitialSearch,
		aiCreditsPerImageCost,
	};

	return context;
};

export { useImageEditorData };
