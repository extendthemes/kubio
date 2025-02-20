import { Button, Dashicon, TextareaControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { chevronLeftSmall } from '@wordpress/icons';
import { useImageEditorContext } from '../context';
import { useCallback, useRef, useState, useEffect } from '@wordpress/element';
import { aiImageMask } from '@kubio/ai';
import { useGenerativeImageContext } from './generative-image-context';
import { UIButtonWithLoading } from '../ui/ui-loading-button';

const SidebarGenerative = () => {
	const [ imagePrompt, setImagePrompt ] = useState( '' );
	const initialImage = useRef( false );

	const {
		backToSection,
		isGenerating,
		setIsGenerating,
		currentSelectedImage,
		addImageVersion,
		setCurrentSelectedImage,
	} = useImageEditorContext();

	const { exportSketchImage, resetCanvasAction, addGeneratedImageToQueue } =
		useGenerativeImageContext();

	useEffect( () => {
		addGeneratedImageToQueue( currentSelectedImage );
	}, [] );

	const generativeMaskImage = useCallback( async () => {
		if ( isGenerating ) {
			return;
		}
		setIsGenerating( true );

		try {
			const response = await aiImageMask( {
				imagePrompt,
				currentSelectedImage: currentSelectedImage.filename,
				maskImage: await exportSketchImage(),
			} );

			if ( response !== '' ) {
				const img = addImageVersion( response[ 0 ] );

				if ( initialImage.current === false ) {
					initialImage.current = img.currentImage;
				}
				addGeneratedImageToQueue( img.newImage );

				resetCanvasAction();
			}
		} catch ( e ) {
			// eslint-disable-next-line no-console
			console.log( e );
		}
		setIsGenerating( false );
	}, [
		isGenerating,
		setIsGenerating,
		imagePrompt,
		currentSelectedImage,
		exportSketchImage,
		addImageVersion,
		resetCanvasAction,
		addGeneratedImageToQueue,
	] );
	return (
		<>
			<Button
				className="kubio-popover-options-button__options-item kubio-popover-options-icon kubio-ai-button-action kubio-ai-button-action-back"
				onClick={ () => {
					if ( initialImage.current !== false ) {
						setCurrentSelectedImage( initialImage.current );
					}
					backToSection( 'EDIT' );
				} }
				icon={ chevronLeftSmall }
			>
				{ __( 'Back', 'kubio' ) }
			</Button>

			<div className="kubio-ai-sidebar-heading">
				<div className="kubio-ai-icon-holder">
					<Dashicon icon="admin-appearance" />
				</div>

				<div className="kubio-ai-text-holder">
					<h3>{ __( 'Generative Fill', 'kubio' ) }</h3>
					<p className="kubio-ai-heading-info">
						{ __(
							'Use the brush to highlight an area of the image and specify the changes you want for that area.',
							'kubio'
						) }
					</p>
				</div>
			</div>

			<TextareaControl
				onChange={ setImagePrompt }
				value={ imagePrompt }
				label={ __( 'Description of changes', 'kubio' ) }
				useDebounce={ false }
			/>

			<UIButtonWithLoading
				className="kubio-popover-options-button__options-item kubio-popover-options-icon kubio-ai-img-sidebar-button"
				onClick={ generativeMaskImage }
				isBusy={ isGenerating }
				disabled={ isGenerating }
				variant={ 'primary' }
				label={ __( 'Generate fill', 'kubio' ) }
				loadingMessage={ __(
					'Please wait, this may take a few minutes.',
					'kubio'
				) }
				infoMessage={ __(
					'All generated images will be saved in the Media Library.',
					'kubio'
				) }
			/>
		</>
	);
};

export { SidebarGenerative };
