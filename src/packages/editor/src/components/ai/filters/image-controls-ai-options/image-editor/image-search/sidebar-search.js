import { GutentagSelectControl } from '@kubio/controls';
import { TextareaControl } from '@wordpress/components';
import { useEffect } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { getImageOrientation } from '../../image-utils';
import { useImageEditorContext } from '../context';
import { UIButtonWithLoading } from '../ui/ui-loading-button';
import { useImageSearchContext } from './image-search-context';
import { imageOrientationOptions, imageSizeOptions } from './options';

const SidebarSearch = () => {
	const {
		imageSearchOptions,
		setSearchOption,
		isSearching,
		setIsSearching,
		searchForImages,
	} = useImageSearchContext();

	const {
		isInitialSearch,
		setIsInitialSearch,
		initialPromptText,
		initialImage,
	} = useImageEditorContext();

	useEffect( () => {
		const getImageOriginalOrientation = async () => {
			const aspectRatio = await getImageOrientation( initialImage );
			setSearchOption( 'imageOrientation', aspectRatio );

			if (
				isInitialSearch === false &&
				imageSearchOptions.aiPrompt !== ''
			) {
				setIsSearching( true );
				searchForImages( false );
				setIsInitialSearch( true );
				initialPromptText.current = '';
			}
		};
		getImageOriginalOrientation();
	}, [ initialImage ] );

	return (
		<>
			<p className="kubio-ai-info">
				{ __(
					'Easily search for free images from Pexels. Just type an image description and Kubio AI will extract search terms to find relevant images.',
					'kubio'
				) }
			</p>

			<TextareaControl
				onChange={ ( val ) => {
					setSearchOption( 'imagePrompt', val );
				} }
				value={ imageSearchOptions.imagePrompt }
				label={ __( 'Image Description', 'kubio' ) }
				useDebounce={ false }
			/>

			<GutentagSelectControl
				label={ __( 'Image Orientation', 'kubio' ) }
				inlineLabel={ false }
				value={ imageSearchOptions.imageOrientation }
				options={ imageOrientationOptions }
				onChange={ ( val ) => {
					setSearchOption( 'imageOrientation', val );
				} }
				size={ '__unstable-large' }
			/>

			<GutentagSelectControl
				label={ __( 'Saved image size', 'kubio' ) }
				inlineLabel={ false }
				value={ imageSearchOptions.imageSize }
				options={ imageSizeOptions }
				onChange={ ( val ) => {
					setSearchOption( 'imageSize', val );
				} }
				size={ '__unstable-large' }
			/>

			<UIButtonWithLoading
				className="kubio-popover-options-button__options-item kubio-popover-options-icon kubio-ai-img-sidebar-button"
				onClick={ () => {
					setIsSearching( true );
					searchForImages( true );
				} }
				isBusy={ isSearching }
				disabled={
					isSearching || imageSearchOptions.imagePrompt.length === 0
				}
				variant={ 'primary' }
				label={ __( 'Search image', 'kubio' ) }
				loadingMessage={ __(
					'Please wait, this may take a few minutes.',
					'kubio'
				) }
			/>
		</>
	);
};

export { SidebarSearch };
