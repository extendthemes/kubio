import { aiImageGenerateFromText } from '@kubio/ai';
import { GutentagSelectControl } from '@kubio/controls';
import { RangeControl, TextareaControl } from '@wordpress/components';
import { useCallback, useEffect, useMemo, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import { map } from 'lodash';
import { useImageEditorContext } from '../context';
import { EDITOR_SECTIONS } from '../image-editor-data';
import { UIButtonWithLoading } from '../ui/ui-loading-button';
import {
	MAX_NUM_OF_IMAGES,
	MIN_NUM_OF_IMAGES,
	aspectRatioOptions,
	getImageStyles,
	getImageTypes,
} from './options';

const SidebarGenerate = () => {
	const [ imageStyleOptions, setImageStyleOptions ] = useState( false );
	const {
		imagePrompt,
		setImagePrompt,
		isGenerating,
		setIsGenerating,
		initialImage,
		saveGeneratedImages,
		setEditorSection,
		aspectRatio,
		setAspectRatio,
		imageStyle,
		setImageStyle,
		imageType,
		setImageType,
		imageSize,
		numberOfImages,
		setNumberOfImages,
		setImageSizeFromOptions,
		aiCreditsPerImageCost,
	} = useImageEditorContext();

	const imageTypes = useMemo(
		() =>
			map( getImageTypes(), ( label, value ) => ( {
				label,
				value,
			} ) ),
		[]
	);

	const imageStyles = useMemo( () => {
		const _styles = getImageStyles();
		const _stylesMap = {};
		const _none = { value: '', label: __( 'None', 'kubio' ) };

		Object.keys( _styles ).forEach( ( key ) => {
			_stylesMap[ key ] = map( _styles[ key ], ( label, value ) => ( {
				label,
				value,
			} ) );
			_stylesMap[ key ].unshift( _none );
		} );

		return _stylesMap;
	}, [] );

	useEffect( () => {
		setImageStyleOptions( imageStyles[ imageType ] ?? '' );
	}, [ imageStyles, imageTypes, imageType ] );

	const generateImages = useCallback( async () => {
		return false;
	}, [
		aspectRatio,
		imageType,
		imagePrompt,
		imageSize,
		imageStyle,
		initialImage,
		isGenerating,
		numberOfImages,
		setEditorSection,
		saveGeneratedImages,
		setIsGenerating,
	] );

	return (
		<div className="kubio-ai-sidebar-controls">
			<p className="kubio-ai-info">
				{ __(
					'Experiment with the latest generative AI and let your imagination define your images.',
					'kubio'
				) }
			</p>
			<TextareaControl
				onChange={ setImagePrompt }
				value={ imagePrompt }
				label={ __( 'Image Description', 'kubio' ) }
				useDebounce={ false }
			/>

			<RangeControl
				label={ __( 'Samples', 'kubio' ) }
				value={ numberOfImages }
				min={ MIN_NUM_OF_IMAGES }
				max={ MAX_NUM_OF_IMAGES }
				initialPosition={ 1 }
				withInputField={ true }
				onChange={ setNumberOfImages }
				className="kubio-ai-range-with-help"
				help={ sprintf(
					/* translators: %s is replaced with the number of credits */
					__(
						'More samples will multiply the cost. Estimated cost: %s credits.',
						'kubio'
					),
					aiCreditsPerImageCost * numberOfImages
				) }
			/>

			<GutentagSelectControl
				label={ __( 'Size', 'kubio' ) }
				inlineLabel={ false }
				value={ aspectRatio }
				options={ aspectRatioOptions }
				onChange={ ( e ) => {
					setAspectRatio( e );
					setImageSizeFromOptions( e );
				} }
				size={ '__unstable-large' }
			/>

			<GutentagSelectControl
				label={ __( 'Image type', 'kubio' ) }
				inlineLabel={ false }
				value={ imageType }
				options={ imageTypes }
				onChange={ ( e ) => {
					setImageType( e );
					setImageStyle( '' );
					setImageStyleOptions( imageStyles[ e ] ?? false );
				} }
				size={ '__unstable-large' }
			/>
			{ imageStyleOptions !== false && (
				<GutentagSelectControl
					label={ __( 'Image style', 'kubio' ) }
					inlineLabel={ false }
					value={ imageStyle }
					options={ imageStyleOptions }
					onChange={ setImageStyle }
					size={ '__unstable-large' }
					disabled={ imageStyleOptions === false }
				/>
			) }

			<UIButtonWithLoading
				className="kubio-popover-options-button__options-item kubio-popover-options-icon kubio-ai-img-sidebar-button"
				onClick={ generateImages }
				isBusy={ isGenerating }
				disabled={ isGenerating || imagePrompt.length === 0 }
				variant={ 'primary' }
				label={ __( 'Generate image', 'kubio' ) }
				loadingMessage={ __(
					'Please wait, this may take a few minutes.',
					'kubio'
				) }
				infoMessage={ __(
					'All generated images will be saved in the Media Library.',
					'kubio'
				) }
			/>
		</div>
	);
};

export { SidebarGenerate };
