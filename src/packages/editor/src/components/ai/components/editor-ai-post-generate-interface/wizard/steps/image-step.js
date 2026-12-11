import { useGetGlobalSessionProp } from '@kubio/editor-data';
import { __ } from '@wordpress/i18n';
import { PresetList } from '../../../../../navigation-sidebar/navigation-general-style/style-presets/preset-list';
import _ from 'lodash';
import { useEffect, useRef, useState } from '@wordpress/element';
import { Icon } from '@wordpress/components';
import { check } from '@wordpress/icons';
import { StepWrapper } from './step-wrapper';
import { getColibriData, useColibriDataHooks } from '@kubio/core';
import { aiSearchedImageSave } from '@kubio/ai';
import { useWizardData } from '../index';

const IMAGE_TYPES = {
	BG_IMAGE: 'bgImage',
	BG_SLIDESHOW: 'bgSlideshow',
	COLUMN_BG_IMG: 'columnBgImage',
	IMAGE_BLOCK: 'imageBlock',
};

const getImageStep = ( type ) => {
	const ImageStep = () => {
		const {
			activeImage,
			onChangeImage,
			initialImg,
			restOfImages,
			isMultiChoice,
		} = useImageStep( { type } );

		const isSlideshow = type === IMAGE_TYPES.BG_SLIDESHOW;

		const { onWizardDataChange } = useWizardData();

		useEffect( () => {
			onWizardDataChange( {
				currentSelectedImage: activeImage,
			} );
		}, [] );

		useEffect( () => {
			if ( isMultiChoice ) {
				onWizardDataChange( {
					currentSelectedImage: _.sortBy( activeImage, ( url ) => {
						return _.indexOf( restOfImages, url );
					} ),
				} );
			} else {
				onWizardDataChange( {
					currentSelectedImage: activeImage,
				} );
			}
		}, [ activeImage ] );

		return (
			<StepWrapper className="kubio-editor-ai-post-generate-interface__wizard__image-step">
				<h2>
					{ ! isSlideshow && __( 'Hero Image', 'kubio' ) }
					{ isSlideshow && __( 'Hero Slideshow', 'kubio' ) }
				</h2>
				<p>
					{ ! isSlideshow &&
						__(
							'Are you happy with the hero image selected by Kubio AI?',
							'kubio'
						) }
					{ isSlideshow &&
						__(
							'Are you happy with the hero slideshow images selected by Kubio AI?',
							'kubio'
						) }
				</p>
				{ initialImg && (
					<div className="kubio-editor-ai-post-generate-interface__wizard__preset-list__first-item">
						<PresetList scrollIntoView={ false }>
							<ImageItem
								src={ initialImg }
								activeImage={ activeImage }
								setActiveImage={ onChangeImage }
							/>
						</PresetList>
					</div>
				) }
				<p className="kubio-editor-ai-post-generate-interface__wizard__list__after-first">
					{ __(
						'Below are a few alternatives. You can also change this later.',
						'kubio'
					) }
				</p>
				<div className="kubio-editor-ai-post-generate-interface__wizard__image-step__image-list">
					<PresetList scrollIntoView={ false }>
						{ restOfImages.map( ( src, index ) => {
							return (
								<ImageItem
									src={ src }
									key={ index }
									activeImage={ activeImage }
									setActiveImage={ onChangeImage }
								/>
							);
						} ) }
					</PresetList>
				</div>
			</StepWrapper>
		);
	};

	return ImageStep;
};

const useImageStep = ( { type } = {} ) => {
	const aiFrontPageHeroImageVariantsData = _.get(
		useGetGlobalSessionProp( 'aiFrontPageHeroImageVariantsData', {} ),
		type,
		{}
	);
	const { currentValue, variants, clientId } =
		aiFrontPageHeroImageVariantsData;
	const isMultiChoice = Array.isArray( currentValue );
	let initialImg, restOfImages;
	if ( ! isMultiChoice ) {
		initialImg = currentValue;
		restOfImages = variants;
	} else {
		restOfImages = currentValue.concat( variants );
		initialImg = null;
	}

	const { wizardContextData, onWizardDataChange } = useWizardData();

	const contextImagePath = `currentHeroImage${ type }`;
	const currentHeroImage = _.get(
		wizardContextData,
		contextImagePath,
		currentValue
	);
	const [ activeImage, setInternalActiveImage ] =
		useState( currentHeroImage );

	/*
	Offer support for multiple choice for slideshow, or single images for the rest of the images
	 */
	const setActiveImage = ( newValue ) => {
		if ( ! isMultiChoice ) {
			setInternalActiveImage( newValue );
			onWizardDataChange?.( {
				[ contextImagePath ]: newValue,
			} );
			return newValue;
		}

		let newActiveImage;

		const elementIsSelected = activeImage?.includes?.( newValue );
		if ( elementIsSelected ) {
			newActiveImage = activeImage?.filter?.(
				( item ) => item !== newValue
			);

			//in case you remove the last element from the slideshow
			if ( _.isEmpty( newActiveImage ) ) {
				newActiveImage = activeImage;
			}

			//keep the order that they are listed on
			newActiveImage = _.sortBy( newActiveImage, ( url ) => {
				return _.indexOf( restOfImages, url );
			} );
		} else {
			newActiveImage = activeImage?.concat?.( [ newValue ] );

			//keep the order that they are listed on
			newActiveImage = _.sortBy( newActiveImage, ( url ) => {
				return _.indexOf( restOfImages, url );
			} );

			//The new image should be first so the client can see the new iamge selecte. But the order of the slides
			//should be in the same order. With this hack we keep the order the same as they are listed in the sidebar
			//and we slide to the new imagel
			const newValueIndex = _.indexOf( newActiveImage, newValue );
			if (
				newValueIndex > 0 &&
				newValueIndex < newActiveImage.length - 1
			) {
				const beforeArray = newActiveImage.slice( 0, newValueIndex );
				const afterArray = newActiveImage.slice( newValueIndex + 1 );
				newActiveImage = [ newValue ].concat( afterArray, beforeArray );
			} else if ( newValueIndex === 0 ) {
				const afterArray = newActiveImage.slice( newValueIndex + 1 );
				newActiveImage = [ newValue ].concat( afterArray );
			} else if ( newValueIndex === newActiveImage.length - 1 ) {
				const beforeArray = newActiveImage.slice( 0, newValueIndex );
				newActiveImage = [ newValue ].concat( beforeArray );
			}
		}

		if ( ! Array.isArray( newActiveImage ) ) {
			newActiveImage = [];
		}
		newActiveImage = _.uniq( newActiveImage );
		//store them sorted in the order of the list in the sidebar. We sort them different locally so we start from the
		//last selected image
		const contextImages = _.sortBy( newActiveImage, ( url ) => {
			return _.indexOf( restOfImages, url );
		} );
		onWizardDataChange?.( {
			[ contextImagePath ]: contextImages,
		} );
		setInternalActiveImage( newActiveImage );
		return newActiveImage;
	};

	const { getBlockWithImageDataHelper } = useBlockWithImageDataHelper();
	const blockWithImageDataHelperRef = useRef();

	useEffect( () => {
		blockWithImageDataHelperRef.current = undefined;
	}, [ type ] );

	const onChangeImage = ( newImage, options = {} ) => {
		const { updateToLocalSlideshowImage, slideshowIndex } = _.merge(
			{
				updateToLocalSlideshowImage: false,
				slideshowIndex: 0,
			},
			options
		);
		let newImageList = [];
		//if images are updating from pexels to localhost don't update the localhost data
		if ( ! updateToLocalSlideshowImage ) {
			newImageList = setActiveImage( newImage );
		}

		if ( ! blockWithImageDataHelperRef.current ) {
			blockWithImageDataHelperRef.current =
				getBlockWithImageDataHelper( clientId );
		}

		const blockWithImageDataHelper = blockWithImageDataHelperRef.current;
		if ( ! blockWithImageDataHelper ) {
			return;
		}

		switch ( type ) {
			case IMAGE_TYPES.BG_IMAGE:
			case IMAGE_TYPES.COLUMN_BG_IMG:
				blockWithImageDataHelper.setStyle(
					'background.image.0.source.url',
					newImage,
					{
						descendants: 'outer',
						media: 'desktop',
					}
				);
				break;
			case IMAGE_TYPES.BG_SLIDESHOW:
				if ( ! updateToLocalSlideshowImage ) {
					if ( Array.isArray( newImageList ) ) {
						const newSlides = newImageList.map( ( url, index ) => {
							return {
								id: index + 1,
								url,
								icon: false,
							};
						} );

						blockWithImageDataHelper.setStyle(
							'background.slideshow.slides',
							newSlides,
							{
								descendants: 'outer',
								media: 'desktop',
								mergeData: false,
							}
						);
					}
				} else {
					//for when you change from pexel image to localhost image
					blockWithImageDataHelper.setStyle(
						`background.slideshow.slides.${ slideshowIndex }.url`,
						newImage,
						{
							descendants: 'outer',
							media: 'desktop',
							mergeData: false,
						}
					);
				}
				break;
			case IMAGE_TYPES.IMAGE_BLOCK:
				blockWithImageDataHelper.setAttribute( 'url', newImage );
				break;
		}
	};

	const saveImageOnNext = async (
		savedImages,
		newImage = '',
		changeImageOptions
	) => {
		if ( newImage === '' ) {
			return false;
		}

		try {
			if ( savedImages.has( newImage ) ) {
				onChangeImage(
					savedImages.get( newImage ),
					changeImageOptions
				);
			} else {
				const response = await aiSearchedImageSave( {
					selectedImage: newImage,
				} );

				if ( response !== '' ) {
					onChangeImage( response.url, changeImageOptions );
					savedImages.set( newImage, response.url );
				}
			}
		} catch ( e ) {
			// eslint-disable-next-line no-console
			console.log( e );
		}
	};

	return {
		activeImage,
		onChangeImage,
		initialImg,
		restOfImages,
		saveImageOnNext,
		isMultiChoice,
	};
};
const useBlockWithImageDataHelper = () => {
	const hooksData = useColibriDataHooks();
	const getBlockWithImageDataHelper = ( clientId ) => {
		const dataHelper = getColibriData(
			{
				clientId,
				autoSave: true,
				loadColibriData: true,
			},
			hooksData
		);
		return dataHelper;
	};

	return {
		getBlockWithImageDataHelper,
	};
};
const ImageItem = ( { src, activeImage, setActiveImage } ) => {
	const isActive = ( () => {
		if ( Array.isArray( activeImage ) ) {
			return activeImage.includes( src );
		}
		return src === activeImage;
	} )();
	return (
		<PresetList.Item
			isActive={ isActive }
			onClick={ () => setActiveImage( src ) }
		>
			<img src={ src } alt="" />
			{ isActive && (
				<div className="kubio-style-preset-list__check">
					<Icon icon={ check } />
				</div>
			) }
		</PresetList.Item>
	);
};

export { getImageStep, useImageStep, IMAGE_TYPES };
