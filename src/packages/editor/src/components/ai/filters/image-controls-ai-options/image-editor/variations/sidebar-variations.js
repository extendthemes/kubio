import { aiImageVariations } from '@kubio/ai';
import { GutentagSelectControl } from '@kubio/controls';
import {
	Button,
	Dashicon,
	RangeControl,
	TextareaControl,
} from '@wordpress/components';
import { useCallback, useEffect, useMemo, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import { chevronLeftSmall } from '@wordpress/icons';
import { map } from 'lodash';
import { calculateSampleSize, getImageSize } from '../../image-utils';
import { useImageEditorContext } from '../context';
import {
	MAX_NUM_OF_IMAGES,
	MIN_NUM_OF_IMAGES,
	getImageStyles,
	getImageTypes,
} from '../generate/options';
import { EDITOR_SECTIONS } from '../image-editor-data';
import { UIButtonWithLoading } from '../ui/ui-loading-button';

const SidebarVariations = ( {
	sectionTitle = __( 'Variations', 'kubio' ),
} ) => {
	const [ imageStyleOptions, setImageStyleOptions ] = useState( false );
	const {
		imagePrompt,
		setImagePrompt,
		isGenerating,
		setIsGenerating,
		initialImage,
		aspectRatio,
		imageStyle,
		setImageStyle,
		imageSize,
		setImageSize,
		numberOfImages,
		setNumberOfImages,
		addImageVariations,
		currentSelectedImage,
		backToSection,
		imageType,
		setImageType,
		aiCreditsPerImageCost,
	} = useImageEditorContext();

	useEffect( () => {
		( async () => {
			if ( initialImage ) {
				const img = await getImageSize( initialImage );
				setImageSize(
					calculateSampleSize(
						img.naturalWidth,
						img.naturalHeight,
						aspectRatio
					)
				);
			}
		} )();
	}, [ initialImage, aspectRatio, setImageSize ] );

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
		if ( isGenerating ) {
			return;
		}

		setIsGenerating( true );
		try {
			const response = await aiImageVariations( {
				imagePrompt,
				currentSelectedImage: currentSelectedImage.filename,
				imageSize,
				imageStyle,
				imageType,
				numberOfImages,
			} );

			if ( response.length > 0 ) {
				addImageVariations( currentSelectedImage.filename, response );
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
		currentSelectedImage.filename,
		imageSize,
		imageStyle,
		imageType,
		numberOfImages,
		addImageVariations,
	] );

	return (
		<>
			<Button
				className="kubio-popover-options-button__options-item kubio-popover-options-icon kubio-ai-button-action kubio-ai-button-action-back"
				onClick={ () => {
					backToSection( EDITOR_SECTIONS.edit );
				} }
				icon={ chevronLeftSmall }
			>
				{ __( 'Back', 'kubio' ) }
			</Button>

			<div className="kubio-ai-sidebar-heading">
				<div className="kubio-ai-icon-holder">
					<Dashicon icon="format-gallery" />
				</div>

				<div className="kubio-ai-text-holder">
					<h3>{ sectionTitle }</h3>
					<p className="kubio-ai-heading-info">
						{ __(
							'Describe the changes you would like to make for the current image.',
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
				disabled={ isGenerating }
				variant={ 'primary' }
				label={ __( 'Create variations', 'kubio' ) }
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

export { SidebarVariations };
