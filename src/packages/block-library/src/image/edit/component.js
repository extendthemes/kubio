import { LinkWrapper, PreviewPlaceholder } from '@kubio/controls';
import {
	BackgroundOverlay,
	useActiveMedia,
	useBlockElementProps,
	useIsBlockPreview,
	useRootElementContext,
	withColibriDataAutoSave,
	withDynamicStyles,
	withStyledElements,
} from '@kubio/core';
import { getBlobByURL, isBlobURL, revokeBlobURL } from '@wordpress/blob';
import {
	BlockIcon,
	MediaPlaceholder,
	MediaUpload,
	MediaUploadCheck,
	RichText,
} from '@wordpress/block-editor';
import { createBlock } from '@wordpress/blocks';
import { withNotices } from '@wordpress/components';
import { compose, usePrevious } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { image as icon } from '@wordpress/icons';
import classnames from 'classnames';
import { cloneDeep, pick } from 'lodash';
import { createUpgradedEmbedBlock } from '../../embed/util';
import { stylesMapper, useComputed } from '../component';
import { ElementsEnum } from '../elements';
import { getOuterAlignClasses } from './config';
import { ALLOWED_MEDIA_TYPES, DEFAULT_SIZE_SLUG } from './constants';
import ImageEditor from './image-editor';
import useClientWidth from './use-client-width';
import { defaultRichTextFormats } from '@kubio/format-library';
import isEqual from 'react-fast-compare';
import { useComputedEdit } from '../hooks/use-computed-edit';
import { isTemporaryImage, useOnSelectImage } from '../hooks/use-image-editing';

/**
 * Is the url for the image hosted externally. An externally hosted image has no
 * id and is not a blob url.
 *
 * @param {number=} id  The id of the image.
 * @param {string=} url The url of the image.
 * @return {boolean} Is the url an externally hosted url?
 */
const isExternalImage = ( id, url ) => url && ! id && ! isBlobURL( url );
const editingImageSizesDefault = {
	width: null,
	height: null,
};
const Component = ( props ) => {
	const {
		computed,
		StyledElements,
		dataHelper,
		setAttributes,
		isSelected,
		insertBlocksAfter,
		onReplace,
		noticeUI,
		noticeOperations,
		imageEditing,
	} = props;

	const {
		isEditingImage,
		setIsEditingImage,
		naturalSize: { naturalWidth, naturalHeight },
		setNaturalSize,
		beforeCroppingRef,
		cropControlsSlot,
	} = imageEditing;

	const {
		url,
		align,
		width,
		height,
		maxWidth,
		maxHeight,
		caption,
		captionEnabled,
		id,
		sizeSlug,
		link,
		overlayBackground,
		withDataBinds,
		frameImageEnabledByMedia,
	} = computed;

	const imagePickerRef = useRef();
	//only used when image has max-width/max-height
	const [ editingImageSizes, setEditingImageSizes ] = useState(
		editingImageSizesDefault
	);
	const containerRef = useRef();
	let { clientWidth, calculateClientWidth } = useClientWidth( containerRef, [
		align,
	] );

	const mediaUpload = useSelect( ( select ) => {
		const { getSettings } = select( 'core/block-editor' );
		return getSettings().mediaUpload;
	} );

	const dimensionsAndSlug = useMemo(
		() => ( { maxWidth, maxHeight, sizeSlug } ),
		[ maxWidth, maxHeight, sizeSlug ]
	);

	const prevDimensionsAndSlug = usePrevious( dimensionsAndSlug );

	useEffect( () => {
		if ( isEqual( dimensionsAndSlug, prevDimensionsAndSlug ) ) {
			return;
		}

		if ( isEditingImage ) {
			setIsEditingImage( false );
		}
	}, [
		dimensionsAndSlug,
		isEditingImage,
		prevDimensionsAndSlug,
		setIsEditingImage,
	] );

	function onUploadError( message ) {
		noticeOperations.removeAllNotices();
		noticeOperations.createErrorNotice( message );
	}

	function computeImageSizes() {
		if ( ! maxWidth && ! maxHeight ) {
			setEditingImageSizes( cloneDeep( editingImageSizesDefault ) );
			return;
		}
		const containerNode = containerRef?.current;
		if ( ! containerNode ) {
			return;
		}
		// eslint-disable-next-line no-shadow
		const image = containerNode.querySelector( 'img' );
		if ( ! image ) {
			return;
		}
		// eslint-disable-next-line no-shadow
		const width = image.width;
		// eslint-disable-next-line no-shadow
		const height = image.height;
		const sizes = {
			width,
			height,
		};
		setEditingImageSizes( sizes );
	}
	const onSelectImage = useOnSelectImage( dataHelper );

	function onSelectURL( newURL ) {
		if ( newURL !== url ) {
			dataHelper.setAttributes( {
				url: newURL,
				id: '',
				sizeSlug: DEFAULT_SIZE_SLUG,
			} );
		}
	}

	const isTemp = isTemporaryImage( id, url );

	// Upload a temporary image on mount.
	useEffect( () => {
		if ( ! isTemp ) {
			return;
		}

		const file = getBlobByURL( url );

		if ( file ) {
			mediaUpload( {
				filesList: [ file ],
				onFileChange: ( [ img ] ) => {
					onSelectImage( img );
				},
				allowedTypes: ALLOWED_MEDIA_TYPES,
				onError: ( message ) => {
					noticeOperations.createErrorNotice( message );
				},
			} );
		}
	}, [] );
	// If an image is temporary, revoke the Blob url when it is uploaded (and is
	// no longer temporary).
	useEffect( () => {
		if ( ! isTemp ) {
			return;
		}

		return () => {
			revokeBlobURL( url );
		};
	}, [ isTemp ] );

	const isExternal = isExternalImage( id, url );
	const isPreview = useIsBlockPreview();

	useEffect( () => {
		if ( isExternal && id ) {
			dataHelper.setAttribute( 'id', '' );
		}
	}, [ isExternal ] );

	const src = isExternal ? url : undefined;
	const mediaPreview = !! url && (
		<img
			alt={ __( 'Edit image', 'kubio' ) }
			title={ __( 'Edit image', 'kubio' ) }
			className={ 'edit-image-preview' }
			src={ url }
		/>
	);

	const mediaPlaceholder = (
		<MediaPlaceholder
			icon={ <BlockIcon icon={ icon } /> }
			onSelect={ onSelectImage }
			onSelectURL={ onSelectURL }
			notices={ noticeUI }
			onError={ onUploadError }
			accept="image/*"
			allowedTypes={ ALLOWED_MEDIA_TYPES }
			value={ { id, src } }
			mediaPreview={ mediaPreview }
			disableMediaButtons={ url }
		/>
	);

	useEffect( () => {
		if ( isSelected ) {
			calculateClientWidth();
		}
	}, [ calculateClientWidth, isSelected ] );

	const onImageError = useCallback(
		function () {
			// Check if there's an embed block that handles this URL.
			const embedBlock = createUpgradedEmbedBlock( {
				attributes: { url },
			} );
			if ( undefined !== embedBlock ) {
				onReplace( embedBlock );
			}
		},
		[ onReplace, url ]
	);

	useEffect( () => {
		if ( ! isSelected ) {
			setIsEditingImage( false );
		}
	}, [ isSelected, setIsEditingImage ] );

	const canEditImage = !! id && !! naturalWidth && !! naturalHeight;

	// measure the rendered image before the image editor replaces it
	beforeCroppingRef.current = computeImageSizes;

	const imagePicker = (
		<MediaUploadCheck>
			<MediaUpload
				onSelect={ onSelectImage }
				allowedTypes={ ALLOWED_MEDIA_TYPES }
				value={ id }
				render={ ( { open } ) => (
					// eslint-disable-next-line jsx-a11y/click-events-have-key-events
					<span
						ref={ imagePickerRef }
						onClick={ open }
						className="kubio-image-media-picker"
						role={ 'button' }
						tabIndex={ -1 }
					/>
				) }
			/>
		</MediaUploadCheck>
	);

	function openMediaPicker() {
		const imagePickerNode = imagePickerRef?.current;
		if ( ! imagePickerNode ) {
			return;
		}
		imagePickerNode.click();
	}

	const frameImage = <StyledElements.FrameImage />;

	const overlay = (
		<StyledElements.Overlay>
			<BackgroundOverlay value={ overlayBackground } />
		</StyledElements.Overlay>
	);

	const element = useRootElementContext();
	const ownerDocument = element?.ownerDocument;

	const activeMedia = useActiveMedia();
	const frameImageEnabled = frameImageEnabledByMedia[ activeMedia ];

	let img = (
		<>
			<LinkWrapper link={ link }>
				<StyledElements.FrameContainer
					onDoubleClick={ openMediaPicker }
				>
					{ withDataBinds.overlayEnabled && overlay }
					<StyledElements.Image
						onError={ onImageError }
						onLoad={ ( event ) => {
							calculateClientWidth();
							setNaturalSize(
								pick( event.target, [
									'naturalWidth',
									'naturalHeight',
								] )
							);
						} }
					/>
					{ frameImageEnabled && frameImage }
				</StyledElements.FrameContainer>
			</LinkWrapper>
			{ imagePicker }
		</>
	);

	let imageWidthWithinContainer;
	let imageHeightWithinContainer;

	if ( clientWidth && naturalWidth && naturalHeight ) {
		const exceedMaxWidth = naturalWidth > clientWidth;
		const ratio = naturalHeight / naturalWidth;
		imageWidthWithinContainer = exceedMaxWidth ? clientWidth : naturalWidth;
		imageHeightWithinContainer = exceedMaxWidth
			? clientWidth * ratio
			: naturalHeight;
	}

	const onImageEditorChange = ( {
		nextWidth,
		nextHeight,
		...attributes
	} ) => {
		setAttributes( attributes );
	};
	if ( canEditImage && isEditingImage ) {
		let currentWidth;
		let currentHeight;
		if ( editingImageSizes?.width ) {
			currentWidth = editingImageSizes?.width;
			clientWidth = currentWidth;
		} else {
			currentWidth =
				width && width !== 'auto' ? width : imageWidthWithinContainer;
		}

		if ( editingImageSizes?.height ) {
			currentHeight = editingImageSizes?.height;
		} else {
			currentHeight =
				height && height !== 'auto'
					? height
					: imageHeightWithinContainer;
		}
		img = (
			<ImageEditor
				id={ id }
				url={ url }
				setAttributes={ onImageEditorChange }
				naturalWidth={ naturalWidth }
				naturalHeight={ naturalHeight }
				width={ currentWidth }
				height={ currentHeight }
				clientWidth={ currentWidth }
				setIsEditingImage={ setIsEditingImage }
				ownerDocument={ ownerDocument }
				currentSlug={ sizeSlug }
				cropControlsSlot={ cropControlsSlot }
			/>
		);
	}
	const split = () => insertBlocksAfter( createBlock( 'core/paragraph' ) );
	const captionProps = useBlockElementProps( ElementsEnum.CAPTION );
	const onChange = withDataBinds.caption.onChange;
	const imgWithControls = (
		<>
			<StyledElements.CaptionContainer>
				{ img }
				{ captionEnabled && (
					<RichText
						{ ...captionProps }
						tagName="figcaption"
						placeholder={ __( 'Write caption…', 'kubio' ) }
						value={ caption }
						onChange={ onChange }
						inlineToolbar
						__unstableOnSplitAtEnd={ split }
						allowedFormats={ defaultRichTextFormats }
					/>
				) }
			</StyledElements.CaptionContainer>
		</>
	);
	return (
		<StyledElements.Outer ref={ containerRef }>
			{ url && imgWithControls }
			{ /* no upload buttons in a block preview */ }
			{ ! url && isPreview ? (
				<PreviewPlaceholder icon={ icon } />
			) : (
				mediaPlaceholder
			) }
		</StyledElements.Outer>
	);
};

const elementsMapperUI = ( { computed, isSelected, className } ) => {
	const { url, width, height, align, alt, sizeSlug } = computed;
	return {
		[ ElementsEnum.OUTER ]: {
			className: () => {
				const alignClasses = getOuterAlignClasses( align );
				return classnames(
					className,
					{
						'is-transient': isBlobURL( url ),
						'is-resized': !! width || !! height,
						'is-focused': isSelected,
						[ `size-${ sizeSlug }` ]: sizeSlug,
					},
					alignClasses
				);
			},
		},
		[ ElementsEnum.IMAGE ]: {
			alt,
		},
	};
};

// a picture whose width is a share of its column, per device — Kubio's frame is an inline-block that shrinks onto the
// picture, so a % of it was the picture's own width. At 100% the frame is a block; under 100% the share is the
// frame's (an inline-block) and the picture fills it, so the frame's decoration and overlay stay on the picture and
// the text alignment places it. Where a device has a share under 100%, every device with a width says the frame's and
// the picture's again (the picture's own width !important). Twin of index.php's mapDynamicStyleToElements; nothing
// for a picture with no % width anywhere
const frameOfWidths = ( dataHelper ) => {
	const widths = dataHelper.getStyleByMedia(
		'width',
		{},
		{ styledComponent: ElementsEnum.IMAGE }
	);
	const set = ( width ) =>
		!! width &&
		width.value !== undefined &&
		width.value !== null &&
		width.value !== '';
	const share = ( width ) =>
		set( width ) && width.unit === '%' && Number( width.value ) < 100;
	const all = Object.values( widths );
	if ( ! all.some( ( w ) => set( w ) && w.unit === '%' ) ) {
		return {};
	}
	const under = all.some( share );
	const frame = {};
	const image = {};
	for ( const [ media, width ] of Object.entries( widths ) ) {
		if ( ! set( width ) ) {
			continue;
		}
		const percent = width.unit === '%';
		if ( ! under ) {
			frame[ media ] = { display: percent ? 'block' : 'inline-block' };
		} else if ( share( width ) ) {
			frame[ media ] = {
				display: 'inline-block',
				width: { value: width.value, unit: '%' },
			};
			image[ media ] = {
				width: { value: 100, unit: '%', important: true },
			};
		} else {
			frame[ media ] = {
				display: percent ? 'block' : 'inline-block',
				// as wide as the picture ( not min( 100%, max-content ), which no browser takes )
				width: { value: width.value, unit: width.unit },
			};
			image[ media ] = { width: { ...width, important: true } };
		}
	}
	return Object.keys( image ).length
		? {
				[ ElementsEnum.FRAME_CONTAINER ]: frame,
				[ ElementsEnum.IMAGE ]: image,
		  }
		: { [ ElementsEnum.FRAME_CONTAINER ]: frame };
};

const ImageCompose = compose(
	withColibriDataAutoSave( [ useComputed, useComputedEdit ] ),
	withDynamicStyles( frameOfWidths ),
	withStyledElements( stylesMapper, elementsMapperUI ),
	withNotices
);

const Image = ImageCompose( Component );

export { Image };
