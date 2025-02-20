import {
	createContext,
	useCallback,
	useContext,
	useState,
} from '@wordpress/element';
import { aiSearchImages } from '@kubio/ai';
import { useImageEditorContext } from '../context';
const ImageSearchContext = createContext( {} );

const useImageSearchContext = () => {
	return useContext( ImageSearchContext );
};

const defaultSearchOptions = {
	imagePrompt: '',
	imageSize: 'medium',
	imageOrientation: 'original',
	aiPrompt: '',
	initialSearch: false,
};

const useImageSearchContextData = () => {
	const { initialImage, initialPromptText } = useImageEditorContext();

	const [ isSearching, setIsSearching ] = useState( false );
	const [ foundImages, setFoundImages ] = useState( [] );
	const [ galleryPage, setGalleryPage ] = useState( 1 );
	const [ foundImagePages, setFoundImagePages ] = useState( 0 );
	const [ savedImages, setSavedImages ] = useState( new Map() );

	const [ imageSearchOptions, setImageSearchOptions ] = useState( {
		...defaultSearchOptions,
		imagePrompt: initialPromptText.current,
		aiPrompt: initialPromptText.current,
	} );

	const setSearchOption = ( name, value ) => {
		setImageSearchOptions( ( prev ) => {
			prev[ name ] = value;
			return { ...prev };
		} );
	};

	const setImageGallery = ( images, resetAfterSearch = false ) => {
		setGalleryPage( images.page + 1 );
		setFoundImagePages( images.total_pages );
		if ( resetAfterSearch === true ) {
			setFoundImages( images?.items );
		} else {
			setFoundImages( ( prev ) => {
				return prev.concat( images?.items );
			} );
		}
	};

	const searchForImages = useCallback(
		async ( resetAfterSearch = false ) => {
			if ( isSearching ) {
				return;
			}
			setIsSearching( true );

			try {
				const response = await aiSearchImages( {
					initialImage,
					page: galleryPage,
					search: imageSearchOptions.imagePrompt,
					imageSize: imageSearchOptions.imageSize,
					imageOrientation: imageSearchOptions.imageOrientation,
					aiPrompt: resetAfterSearch
						? ''
						: imageSearchOptions.aiPrompt,
				} );

				if ( response ) {
					setImageGallery( response, resetAfterSearch );
					if ( response.ai_query ) {
						setSearchOption( 'aiPrompt', response.ai_query );
					}
				}
			} catch ( e ) {
				// eslint-disable-next-line no-console
				console.log( e );
			}
			setIsSearching( false );
		},
		[
			isSearching,
			initialImage,
			galleryPage,
			imageSearchOptions.imagePrompt,
			imageSearchOptions.imageSize,
			imageSearchOptions.imageOrientation,
			imageSearchOptions.aiPrompt,
		]
	);

	const saveImage = ( image, savedURL, id = 0 ) => {
		setSavedImages( savedImages.set( image, { url: savedURL, id } ) );
	};

	return {
		imageSearchOptions,
		setSearchOption,
		isSearching,
		setIsSearching,
		setImageGallery,
		foundImages,
		galleryPage,
		foundImagePages,
		searchForImages,
		savedImages,
		setSavedImages,
		saveImage,
	};
};

export { ImageSearchContext, useImageSearchContext, useImageSearchContextData };
