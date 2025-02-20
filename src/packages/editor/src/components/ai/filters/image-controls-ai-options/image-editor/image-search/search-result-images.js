import { __, sprintf } from '@wordpress/i18n';
import { useCallback, useEffect, useRef, useState } from '@wordpress/element';
import { useImageSearchContext } from './image-search-context';
import { SingleImage } from './single-image';
import { Button } from '@wordpress/components';
import { useImageEditorContext } from '../context';
import { aiSearchedImageSave } from '@kubio/ai';

const SearchResultImages = () => {
	const containerRef = useRef();

	const {
		foundImages,
		foundImagePages,
		galleryPage,
		searchForImages,
		isSearching,
		savedImages,
		saveImage,
		imageSearchOptions,
	} = useImageSearchContext();

	const { isGenerating, setIsGenerating, onSelectImageAction } =
		useImageEditorContext();

	const [ hasMore, setHasMore ] = useState( false );

	useEffect( () => {
		setHasMore( galleryPage < foundImagePages );
	}, [ foundImagePages, galleryPage ] );

	const saveSearchedImage = useCallback(
		async ( image, selectImage = false ) => {
			if ( isGenerating || savedImages.has( image ) ) {
				const savedImage = savedImages.get( image );

				if ( selectImage ) {
					onSelectImageAction(
						savedImage.url,
						imageSearchOptions.aiPrompt,
						savedImage.id
					);
				}
			}
			setIsGenerating( true );

			try {
				const response = await aiSearchedImageSave( {
					selectedImage: image,
				} );

				if ( response !== '' ) {
					saveImage( image, response.url, response.id );

					if ( selectImage ) {
						onSelectImageAction(
							response.url,
							imageSearchOptions.aiPrompt,
							response.id
						);
					}
				}
			} catch ( e ) {
				// eslint-disable-next-line no-console
				console.log( e );
			}
			setIsGenerating( false );
		},
		[
			imageSearchOptions.aiPrompt,
			isGenerating,
			onSelectImageAction,
			saveImage,
			savedImages,
			setIsGenerating,
		]
	);

	return (
		<div
			className="kubio-ai-generated-images--infinite-list"
			ref={ containerRef }
		>
			<div className="kubio-ai-search-images ">
				{ foundImages.map( ( image, index ) => (
					<SingleImage
						image={ image }
						key={ index }
						saveImage={ saveSearchedImage }
						canSave={ ! savedImages.has( image.url ) }
					/>
				) ) }
			</div>
			{ hasMore && (
				<>
					<div className="kubio-ai-more">
						<Button
							className="kubio-popover-options-button__options-item kubio-popover-options-icon kubio-ai-load-more-button"
							variant={ 'primary' }
							onClick={ searchForImages }
							isBusy={ isSearching }
							disabled={ isSearching }
						>
							{ __( 'Get more images', 'kubio' ) }
						</Button>
					</div>
					<p
						className="kubio-by-pexels"
						dangerouslySetInnerHTML={ {
							__html: sprintf(
								// translators: %s is the url to pexels
								__(
									'The media items like photos and videos are provided by %s',
									'kubio'
								),
								`<a href='https://www.pexels.com/' target='_blank'>Pexels</a>`
							),
						} }
					/>
				</>
			) }
		</div>
	);
};

export { SearchResultImages };
