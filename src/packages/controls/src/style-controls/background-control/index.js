import {
	getActiveMediaFromRegistry,
	useDeepCallback,
	useKubioBlockContext,
} from '@kubio/core';
import { AddItemIcon, ResetIcon } from '@kubio/icons';
import { mergeNoArrays } from '@kubio/utils';
import {
	BaseControl,
	Button,
	FormToggle,
	// eslint-disable-next-line @wordpress/no-unsafe-wp-apis
	__experimentalInputControl as InputControl,
	withFilters,
} from '@wordpress/components';
import { Icon, info } from '@wordpress/icons';
import { useSelect } from '@wordpress/data';
import { useEffect, useMemo, useRef, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import {
	each,
	find,
	get,
	isArray,
	isEmpty,
	isFunction,
	isObject,
	merge,
	mergeWith,
	noop,
	set,
} from 'lodash';
import isEqual from 'react-fast-compare';
import {
	ColorIndicatorPopover,
	FocalPointMediaPicker,
	FoldGroup,
	GradientControlWithPresets,
	GutentagSelectControl,
	InlineLabeledControl,
	MediaPicker,
	PopoverOptionsButton,
	RangeWithUnitControl,
	SeparatorHorizontalLine,
	SortableAccordion,
	ToggleControl,
	ToggleGroup,
} from '../../components';
import GutentagRangeControl from '../../components/range-control/range-control';
import { ControlNotice } from '../../notices';
import * as BackgroundUiUtils from './constants';
import { BackgroundLayersRow } from './layers';
import { PatternControl } from './pattern-control';
import { ComposedGradientControl } from './composed-gradient-control';
import {
	MediaThumbnail,
	RowPopover,
	ThumbnailPopover,
	ThumbnailStack,
	fileNameOf,
} from './parts';
import { PositionAndSize } from './position-and-size';

import { useUIVersion } from '@kubio/core-hooks';
import webGradients from '../../components/gradient-control-with-presets/webgradients';

const {
	DefaultValue,
	overlayShapes,
	BackgroundTypesOptions,
	ImagePositionMap,
	TEXT_BLOCKS,
	ImageProperties,
	imagePositionToShorthand,
	positionUnitOf,
	positionHasUnits,
	plainPosition,
	BackgroundTypesEnum,
	videoTypes,
} = BackgroundUiUtils;

const SlideShowDefault = DefaultValue.slideshow;

const sizeUnitsOptions = [ { label: __( '%', 'kubio' ), value: '%' } ];

// The overlay's settings ( the popup of the overlay's cog ): its kind ( Color, Gradient, Shape only ) unless the caller
// picks it ( the Background overlay's tiles ), the color and its opacity or the gradient, the Kubio shape and its light
const OverlaySettings = ( {
	localValue,
	updateValue = noop,
	onReset = noop,
	withTypes = true,
} ) => {
	const overlayType = get( localValue, 'overlay.type' );
	const overlayShape = get( localValue, 'overlay.shape.value' );
	const handleReset = ( path ) => () => {
		onReset( path );
	};
	return (
		<div
			className={
				'kubio-background-overlay-container kubio-background-popup__body'
			}
		>
			<BaseControl>
				{ withTypes && (
					<BaseControl>
						<ToggleGroup
							className={
								'kubio-background-overlay-toggle-group'
							}
							value={ get( localValue, 'overlay.type' ) }
							onChange={ ( newValue ) =>
								updateValue( 'overlay.type', newValue )
							}
							options={ [
								{
									value: 'color',
									label: __( 'Color', 'kubio' ),
								},
								{
									value: 'gradient',
									label: __( 'Gradient', 'kubio' ),
								},
								{
									value: 'shapeOnly',
									label: __( 'Shape Only', 'kubio' ),
								},
							] }
						/>
					</BaseControl>
				) }

				{ overlayType === 'color' && (
					<>
						<ColorIndicatorPopover
							showReset={ true }
							alpha={ false }
							color={ get( localValue, 'overlay.color.value' ) }
							label={ __( 'Color', 'kubio' ) }
							onChange={ ( value ) =>
								updateValue( 'overlay.color.value', value )
							}
							onReset={ handleReset( 'overlay.color.value' ) }
						/>
						<div className="kubio-background-overlay-range-control">
							<GutentagRangeControl
								label={ __( 'Opacity', 'kubio' ) }
								className={ 'kubio-background-overlay-opacity' }
								resetValue={ 0.5 }
								value={ get(
									localValue,
									'overlay.color.opacity'
								) }
								onChange={ ( value ) => {
									updateValue(
										'overlay.color.opacity',
										value.toFixed( 2 )
									);
								} }
								min={ 0 }
								max={ 1 }
								capMin={ true }
								capMax={ true }
								step={ 0.1 }
							/>
						</div>
					</>
				) }

				{ overlayType === 'gradient' && (
					<>
						{ /* as the background's gradient: the thumbnail opens the presets ( the last level ), the
						settings under it ( a stop's color picker is the last level ) */ }
						<InlineLabeledControl
							className="kubio-popover-options-button kubio-background-compact-row"
							label={ __( 'Gradient', 'kubio' ) }
						>
							<ThumbnailPopover
								label={ __( 'Pick another gradient', 'kubio' ) }
								popoverClass="kubio-gradient-popover"
								style={ {
									backgroundImage: get(
										localValue,
										'overlay.gradient'
									),
								} }
							>
								{ ( close ) => (
									<GradientControlWithPresets
										view="presets"
										value={ get(
											localValue,
											'overlay.gradient'
										) }
										onChange={ ( value ) =>
											updateValue(
												'overlay.gradient',
												value
											)
										}
										onPicked={ close }
										forceAlpha={ false }
										forceAlphaForPreset={ 0.7 }
									/>
								) }
							</ThumbnailPopover>
						</InlineLabeledControl>
						<GradientControlWithPresets
							view="settings"
							value={ get( localValue, 'overlay.gradient' ) }
							onChange={ ( value ) =>
								updateValue( 'overlay.gradient', value )
							}
							forceAlpha={ false }
							showExternalOpacityControl={ true }
						/>
					</>
				) }
			</BaseControl>

			{ overlayType !== 'shapeOnly' && <SeparatorHorizontalLine /> }

			<GutentagSelectControl
				label={ __( 'Overlay shape', 'kubio' ) }
				value={ get( localValue, 'overlay.shape.value' ) }
				options={ overlayShapes }
				inlineLabel={ false }
				onChange={ ( newValue ) => {
					const { value, isTile } = find( overlayShapes, {
						value: newValue,
					} );
					updateValue( 'overlay.shape', {
						value,
						isTile,
					} );
				} }
			/>

			{ overlayShape !== 'none' && (
				<div className="kubio-background-overlay-range-control kubio-range-control-tooltip-above">
					<GutentagRangeControl
						label={ __( 'Shape light', 'kubio' ) }
						className={ 'kubio-background-overlay-shape-light' }
						resetValue={ 0 }
						value={ get( localValue, 'overlay.shape.light' ) }
						onChange={ ( value ) =>
							updateValue( 'overlay.shape.light', value )
						}
					/>
				</div>
			) }
		</div>
	);
};

const OverlayControl = ( {
	localValue,
	updateValue = noop,
	onReset = noop,
	overlayLabel = __( 'Background overlay', 'kubio' ),
} ) => {
	const { uiVersion: KUBIO_UI_VERSION } = useUIVersion();

	return (
		<PopoverOptionsButton
			label={ overlayLabel }
			toggable={ true }
			onToggleChange={ ( newValue ) =>
				updateValue( 'overlay.enabled', newValue )
			}
			enabled={ get( localValue, 'overlay.enabled', false ) }
			popoverClass="kubio-background-popup"
			position={
				KUBIO_UI_VERSION === 2 ? 'bottom center' : 'middle left'
			}
			popupContent={
				<OverlaySettings
					localValue={ localValue }
					updateValue={ updateValue }
					onReset={ onReset }
				/>
			}
		/>
	);
};

// the image background's "Use feature image if available" and "Use parallax" switches
let ImageExtraSwitches = () => null;

const BackgroundControl = ( {
	value: initialValue = {},
	//set state as normal by default to avoid problems with not setting state on every location the control is used
	state = '',
	labelColor = __( 'Background color', 'kubio' ),
	onChange: onValueChange,
	onReset: onValueReset = noop,
	filters = {},
	...otherProps
} ) => {
	// the selected block: Clip to text is offered on the text blocks
	const selectedBlockName = useSelect( ( select ) => {
		const { getSelectedBlockClientId, getBlockName } =
			select( 'core/block-editor' );
		const selectedId = getSelectedBlockClientId();
		return selectedId ? getBlockName( selectedId ) : null;
	}, [] );
	const currentMedia = useSelect( ( select ) => {
		return getActiveMediaFromRegistry( select );
	}, [] );

	const [ value, setValue ] = useState( initialValue );
	// several writes as one commit ( a type change and the resets after it ): one render, no flicker in the panel
	const { dataHelper: contextDataHelper } = useKubioBlockContext() || {};
	const dataHelper = otherProps.dataHelper || contextDataHelper;
	const inOneCommit = ( writes ) =>
		dataHelper?.group ? dataHelper.group( writes ) : writes();

	//merge no array but ignore the image array(just merge the image array normally)
	const mergedValue = mergeWith(
		{},
		DefaultValue,
		value,
		( objValue, srcValue ) => {
			if (
				isArray( objValue ) &&
				isArray( srcValue ) &&
				//the background image is an array, skip it
				! get( objValue, '[0].attachment' ) &&
				srcValue.length
			) {
				return srcValue;
			}
		}
	);

	const getValue = ( path, defaultValue ) => {
		return get( mergedValue, path, defaultValue );
	};

	const isNormalState = state === '' || state === 'normal';

	const bgType = getValue( 'type' );

	const bgIsNoneImageOrGradient =
		bgType === BackgroundTypesEnum.NONE ||
		bgType === BackgroundTypesEnum.IMAGE ||
		bgType === BackgroundTypesEnum.GRADIENT;

	const bgIsVideoOrSlideshow =
		bgType === BackgroundTypesEnum.VIDEO ||
		bgType === BackgroundTypesEnum.SLIDESHOW;

	const onChange = useDeepCallback(
		( nextValue, path, options ) => {
			const localChanges = merge( {}, value, nextValue );
			setValue( localChanges );
			onValueChange( nextValue, path, options );
		},
		[ value, setValue, onValueChange ]
	);

	// the block's value taken in when it really changes ( undo, another state or block ): the same data again as a new
	// object ( it comes while a change is still queued for the store, ~30ms ) would undo that change for a moment ( a
	// switch turned on went off and on again, its cog flickering )
	const lastInitialValue = useRef( initialValue );
	useEffect( () => {
		if ( isEqual( lastInitialValue.current, initialValue ) ) {
			return;
		}
		lastInitialValue.current = initialValue;
		if ( ! isEqual( initialValue, value ) ) {
			setValue( initialValue );
		}
		// value too: the first line returns while the block's value is the same, so a local change resets nothing
	}, [ initialValue, value ] );

	const filtersDefault = {
		types: [ 'none', 'image', 'gradient' ],
		image: {
			showParallax: false,
			forceBackgroundLayer: false,
			featuredImage: {
				show: false,
			},
		},
		showOverlayOptions: false,
		// the layers over an image or a gradient: the elements that list them ( the hero )
		showLayers: false,
	};

	const mergedFilters = mergeNoArrays( {}, filtersDefault, filters );
	const allowedTypes = get( mergedFilters, 'types', [] );
	// the element's overlay, or one it already has ( saved elsewhere, stays editable )
	const showOverlayOptions =
		( get( mergedFilters, 'showOverlayOptions' ) ||
			!! get( value, 'overlay.enabled' ) ) &&
		isNormalState;
	const showImageParallax =
		get( mergedFilters, 'image.showParallax' ) && isNormalState;
	const showFeaturedImage =
		get( mergedFilters, 'image.featuredImage.show' ) && isNormalState;

	// the element's types, and the one it already has ( a background saved elsewhere stays visible and editable )
	const availableTypes = BackgroundTypesOptions.filter(
		( type ) =>
			allowedTypes.includes( type.value ) ||
			( type.value === bgType && type.value !== undefined )
	);

	let disabledTypes = [];
	if ( ! isNormalState ) {
		if ( bgIsNoneImageOrGradient ) {
			disabledTypes = [
				BackgroundTypesEnum.VIDEO,
				BackgroundTypesEnum.SLIDESHOW,
			];
		}
		if ( bgIsVideoOrSlideshow ) {
			disabledTypes = Object.values( BackgroundTypesEnum );
			//remove the current type
			//disabledTypes = allTypes.filter((type) => type !== bgType);
		}
	}

	const isImageParallax = !! getValue( 'image.0.useParallax' );
	const isFeaturedImage = !! getValue( 'image.0.useFeaturedImage' );

	const { featuredImageUrl } = useSelect( ( select ) => {
		const featuredImageId =
			select( 'core/editor' ).getEditedPostAttribute( 'featured_media' );
		let featuredImageData = null;
		if ( 0 !== featuredImageId ) {
			featuredImageData = select( 'core' ).getEntityRecord(
				'postType',
				'attachment',
				featuredImageId
			);
			featuredImageData = get( featuredImageData, 'source_url' );
		}

		return {
			featuredImageUrl: featuredImageData,
		};
	} );

	let imageURL = getValue( 'image.0.source.url' );

	// Avoid setting this from featured image when we don't have one.
	if ( isFeaturedImage && !! featuredImageUrl ) {
		imageURL = featuredImageUrl;
	}
	const imagePosition = getValue( 'image.0.position', { x: 50, y: 50 } );
	const videoPosition = getValue( 'video.position', { x: 50, y: 50 } );

	let imageSize = getValue( 'image.0.size' );
	if ( imageSize ) {
		if ( isObject( imageSize ) ) {
			imageSize = 'custom';
		}
	}

	const imageFocalPoint = ! isObject( imagePosition )
		? ImagePositionMap[ imagePosition ]
		: imagePosition;

	const customPositionLeft = {
		value: imageFocalPoint.x,
		unit: positionUnitOf( imageFocalPoint, 'x' ),
	};
	const customPositionTop = {
		value: imageFocalPoint.y,
		unit: positionUnitOf( imageFocalPoint, 'y' ),
	};

	const imageHasCustomPosition = useMemo( () => {
		if ( isObject( imagePosition ) ) {
			return ! find( ImagePositionMap, plainPosition( imagePosition ) );
		}
		return false;
	}, [ imagePosition ] );

	const imageDropDownPosition = imageHasCustomPosition
		? 'custom'
		: imagePositionToShorthand( imagePosition );

	const [ currentPosition, setCurrentPosition ] = useState(
		imageDropDownPosition
	);

	const videoFocalPoint = ! isObject( videoPosition )
		? ImagePositionMap[ videoPosition ]
		: videoPosition;

	const customVideoPositionLeft = {
		value: videoFocalPoint.x,
		unit: '%',
	};
	const customVideoPositionTop = {
		value: videoFocalPoint.y,
		unit: '%',
	};

	const videoHasCustomPosition = useMemo( () => {
		if ( isObject( videoPosition ) ) {
			return ! find( ImagePositionMap, videoPosition );
		}
		return false;
	}, [ videoPosition ] );

	const videoDropDownPosition = videoHasCustomPosition
		? 'custom'
		: imagePositionToShorthand( videoPosition );

	const [ currentVideoPosition, setCurrentVideoPosition ] = useState(
		videoDropDownPosition
	);

	const possibleImagePositions = ImageProperties.position;
	const videoType = getValue( 'video.type' );

	const slideshowItems = getValue( `slideshow.slides`, [] ).map( ( item ) => {
		return { ...item, icon: false };
	} );

	// setters
	const updateValue = ( path, updatedValue ) => {
		const newValue = set( {}, path, updatedValue );
		onChange( newValue );
	};
	const updateValueNoMergeArrays = ( path, updatedValue ) => {
		const newValue = set( {}, path, updatedValue );

		onValueChange( newValue, null, { mergeArrays: false } );
		const localChanges = mergeNoArrays( {}, value, newValue );
		setValue( localChanges );
	};
	const updatePosition = ( updatedValue ) => {
		if ( updatedValue !== 'custom' ) {
			updateValue( 'image.0.position', updatedValue );
		}

		setCurrentPosition( updatedValue );
	};

	const updateVideoPosition = ( updatedValue ) => {
		if ( updatedValue !== 'custom' ) {
			updateValue( 'video.position', ImagePositionMap[ updatedValue ] );
		}

		setCurrentVideoPosition( updatedValue );
	};

	const onOverlayReset = ( path ) => {
		onReset( path )();
	};
	const onReset = ( path ) => () => {
		if ( 'image.0.position' === path ) {
			setCurrentPosition( 'center center' );
		}
		onValueReset( path );
	};

	const updateValues = ( valuesMap = {} ) => {
		let newValue = {};

		each( valuesMap, ( updatedValue, path ) => {
			newValue = set( newValue, path, updatedValue );
		} );

		onChange( newValue );
	};

	const onColorChange = ( newColor ) => {
		updateValue( 'color', newColor );
	};

	// the type and the resets after it in one commit: separate writes rendered the panel ( and the canvas ) between them
	const onBackgroundTypeChange = ( newType ) =>
		inOneCommit( () => {
			const newValue = {
				type: newType,
			};

			if (
				newType === BackgroundTypesEnum.GRADIENT ||
				newType === BackgroundTypesEnum.IMAGE
			) {
				set( newValue, 'image[0].source.type', newType );
			}

			// a new gradient starts from Winter Neva ( user ): written in the block, the default in types.json stays ( the
			// blocks that use it keep their look ); a gradient the block has already is kept
			if (
				newType === BackgroundTypesEnum.GRADIENT &&
				! get( value, 'image[0].source.gradient' )
			) {
				set(
					newValue,
					'image[0].source.gradient',
					webGradients.winter_neva
				);
			}

			if (
				isNormalState &&
				( newType === BackgroundTypesEnum.VIDEO ||
					newType === BackgroundTypesEnum.SLIDESHOW )
			) {
				//container like components(column, row, section, etc...) only have normal and hover states. These types
				//of components are the only ones that supports video/slideshow bg
				const states = [ 'hover' ];

				//This issue is not fixed, but the problem is low priority
				// eslint-disable-next-line no-shadow
				states.forEach( ( state ) => {
					onChange( {}, null, {
						unset: true,
						state,
						media: currentMedia,
					} );
				} );
			}

			onChange( newValue );
			// None leaves only the color ( user, 2026-11-23 ): the image or gradient, every layer over it and Clip to text
			// dropped, not kept for a later Image / Gradient
			if ( newType === BackgroundTypesEnum.NONE ) {
				onValueReset( 'image' );
				onValueReset( 'clip' );
			} else if ( newType !== BackgroundTypesEnum.IMAGE ) {
				//remove image url when changing type so no unwanted images are saved in predefined sections by mistake
				onValueReset( 'image[0].source.url' );
				onValueReset( 'image[0].position' );
				onValueReset( 'image[0].sizeCustom' );
			}
		} );

	const onBackgroundTypeReset = () => {
		// if (!isNormalState) {
		onValueReset();
		// }
	};

	const onImageChange = ( newImageValue ) => {
		const focalPoint = newImageValue.focalPoint;
		updateValues( {
			'image.0.source.url': newImageValue.url,
			// the focal point is in %: a custom position's units go back to % ( a merge would keep them )
			'image.0.position':
				isObject( focalPoint ) && positionHasUnits( imagePosition )
					? { ...focalPoint, xUnit: '%', yUnit: '%' }
					: focalPoint,
		} );
	};

	// a new image from the thumbnail ( or the parallax image's picker ): the focal point kept, a featured image no longer
	// used
	const onImageThumbnailChange = ( media ) => {
		updateValues( {
			'image.0.source.url': media.url,
			...( isFeaturedImage ? { 'image.0.useFeaturedImage': false } : {} ),
		} );
	};

	const onImageSizeChange = ( newValue ) => {
		if ( ! isEmpty( get( value, 'image.0.sizeCustom' ) ) ) {
			onReset( 'image.0.sizeCustom' )();
		}
		updateValue( 'image.0.size', newValue );
	};

	const onInternalVideoChange = ( newVideoValue ) => {
		updateValues( {
			'video.internal.url': newVideoValue.url,
			'video.position': newVideoValue.focalPoint,
		} );
	};
	// a custom position's side with its unit ( Left / Top ); the units written once one isn't % ( or was: a merge would
	// keep it )
	const onCustomPositionChange = ( side, { value: sideValue, unit } ) => {
		const position = {
			x: customPositionLeft.value,
			y: customPositionTop.value,
			xUnit: customPositionLeft.unit,
			yUnit: customPositionTop.unit,
			[ side ]: sideValue,
			[ `${ side }Unit` ]: unit || '%',
		};
		const withUnits =
			positionHasUnits( imagePosition ) ||
			position.xUnit !== '%' ||
			position.yUnit !== '%';
		onChange(
			set(
				{},
				'image.0.position',
				withUnits ? position : { x: position.x, y: position.y }
			)
		);
	};

	const onVideoPositionChange = ( newPositionX, newPositionY ) => {
		const focalPoint = {
			x: newPositionX,
			y: newPositionY,
		};
		const newValue = set( {}, 'video.position', focalPoint );
		onChange( newValue );
	};

	const getSizeValue = ( side ) => {
		return get( mergedValue, `image.0.sizeCustom.${ side }`, 0 );
	};

	const onCustomSizeChange = ( side, nextValue ) => {
		const customSize = {
			size: 'custom',
			sizeCustom: {
				[ side ]: nextValue,
			},
		};

		const changes = set( {}, 'image.0', customSize );
		onChange( changes );
	};

	const onSlideshowSortEnd = ( { oldIndex, newIndex } ) => {
		const newItems = [ ...slideshowItems ];
		const item = newItems.splice( oldIndex, 1 )[ 0 ];

		newItems.splice( newIndex, 0, item );
		// eslint-disable-next-line no-shadow
		newItems.forEach( ( item, index ) => ( item.id = index + 1 ) );

		updateValueNoMergeArrays( `slideshow.slides`, newItems );
	};

	const removeSlideshowItem = ( item, index ) => {
		const newItems = [ ...slideshowItems ];
		newItems.splice( index, 1 );
		// eslint-disable-next-line no-shadow
		newItems.forEach( ( item, index ) => ( item.id = index + 1 ) );
		updateValueNoMergeArrays( `slideshow.slides`, newItems );
	};
	const addSlideshowItem = ( startFrom ) => {
		const newItems = [ ...slideshowItems ];
		startFrom = startFrom ?? SlideShowDefault.slides[ 0 ];
		const item = {
			...startFrom,
			id: newItems.length + 1,
		};
		newItems.push( item );
		updateValueNoMergeArrays( `slideshow.slides`, newItems );
	};

	// a slide's image ( its thumbnail in the slides' list )
	const onSlideImageChange = ( index, media ) => {
		const items = set(
			[ ...getValue( `slideshow.slides`, [] ) ],
			`${ index }.url`,
			media.url
		);
		updateValueNoMergeArrays( `slideshow.slides`, items );
	};

	const onChangeSlideDuration = ( newValue ) => {
		let slideshow = {
			duration: {
				value: newValue,
			},
		};

		const durationValue = newValue;
		const speedValue = getValue( 'slideshow.speed.value' );
		if (
			! isNaN( durationValue ) &&
			! isNaN( speedValue ) &&
			parseFloat( durationValue ) < parseFloat( speedValue )
		) {
			slideshow = {
				...slideshow,
				speed: {
					value: newValue,
				},
			};
		}
		updateValue( 'slideshow', slideshow );
	};
	const showImageUpload = ! isFeaturedImage;

	// the block's background under its layers ( the layers' swatches ): the image or the gradient, over the color
	let layersBaseImage;
	if ( bgType === BackgroundTypesEnum.IMAGE && imageURL ) {
		layersBaseImage = `url("${ imageURL }")`;
	} else if ( bgType === BackgroundTypesEnum.GRADIENT ) {
		layersBaseImage = getValue( 'image.0.source.gradient' );
	}
	const layersBase = {
		image: layersBaseImage,
		color: getValue( 'color' ),
	};

	return (
		<>
			<ColorIndicatorPopover
				showReset={ true }
				color={ getValue( 'color' ) }
				label={ labelColor }
				alpha={ true }
				onChange={ onColorChange }
				onReset={ onReset( 'color' ) }
			/>

			<SeparatorHorizontalLine />

			<ToggleGroup
				label={ __( 'Background type', 'kubio' ) }
				className={ 'kubio-background-type-container' }
				allowReset={ true }
				value={ getValue( 'type' ) }
				options={ availableTypes }
				disabledOptions={ disabledTypes }
				resetOnLabel={ true }
				onReset={ onBackgroundTypeReset }
				onChange={ onBackgroundTypeChange }
			/>

			{ /*{showBackgroundTypeSeparator && <SeparatorHorizontalLine />}*/ }

			{ /*IMAGE TYPE: the image's thumbnail ( the media library ) and its settings' cog ( P2 )*/ }
			{ bgType === BackgroundTypesEnum.IMAGE && (
				<PopoverOptionsButton
					label={ __( 'Background image', 'kubio' ) }
					popoverClass={
						'kubio-background-control-popover kubio-background-popup'
					}
					onPopoverOpen={ () => {
						setCurrentPosition( imageDropDownPosition );
					} }
					popoverWidth={ 300 }
					beforeOptionsButton={
						<>
							{ isFunction( otherProps.beforeImageOptionsButton )
								? otherProps.beforeImageOptionsButton( {
										updateValues,
										imageURL,
								  } )
								: otherProps.beforeImageOptionsButton }
							<MediaThumbnail
								type="image"
								url={ imageURL }
								label={ __( 'Change the image', 'kubio' ) }
								onSelect={ onImageThumbnailChange }
							/>
						</>
					}
					popupContent={
						<div
							className={
								'kubio-background-image-settings-container kubio-background-popup__body'
							}
						>
							{ ! isImageParallax && (
								<FocalPointMediaPicker
									types={ [ 'image' ] }
									url={ imageURL }
									focalPoint={ imageFocalPoint }
									onChange={ onImageChange }
									showButton={ showImageUpload }
								/>
							) }
							{ isImageParallax && (
								<MediaPicker
									types={ [ 'image' ] }
									value={ { url: imageURL } }
									showButton={ showImageUpload }
									onChange={ onImageThumbnailChange }
								/>
							) }
							{ /* a parallax image is drawn by the parallax script: no position or size of its own */ }
							{ ! isImageParallax && (
								<FoldGroup>
									<PositionAndSize
										position={ {
											value: currentPosition,
											onChange: updatePosition,
											onReset:
												onReset( 'image.0.position' ),
											custom: {
												x: customPositionLeft,
												y: customPositionTop,
											},
											onCustomChange:
												onCustomPositionChange,
											onCustomReset: ( side ) =>
												onReset(
													`image.0.position.${ side }`
												)(),
										} }
										attachment={ {
											value: getValue(
												'image.0.attachment'
											),
											onChange: ( newValue ) =>
												updateValue(
													'image.0.attachment',
													newValue
												),
											onReset:
												onReset( 'image.0.attachment' ),
										} }
										repeat={ {
											value: getValue( 'image.0.repeat' ),
											onChange: ( newValue ) =>
												updateValue(
													'image.0.repeat',
													newValue
												),
											onReset:
												onReset( 'image.0.repeat' ),
										} }
										size={ {
											value: imageSize,
											onChange: onImageSizeChange,
											onReset: onReset( 'image.0.size' ),
											custom: {
												x: getSizeValue( 'x' ),
												y: getSizeValue( 'y' ),
											},
											onCustomChange: onCustomSizeChange,
											onCustomReset: ( side ) =>
												onReset(
													`image.0.sizeCustom.${ side }`
												)(),
										} }
									/>
								</FoldGroup>
							) }
							<ImageExtraSwitches
								showFeaturedImage={ showFeaturedImage }
								isFeaturedImage={ isFeaturedImage }
								showImageParallax={ showImageParallax }
								isImageParallax={ isImageParallax }
								updateValue={ updateValue }
							/>
						</div>
					}
				/>
			) }

			{ /*VIDEO TYPE: the video's thumbnail ( the media library, a video of the site ) and its settings' cog ( P8 )*/ }
			{ bgType === BackgroundTypesEnum.VIDEO && isNormalState && (
				<PopoverOptionsButton
					label={ __( 'Background video', 'kubio' ) }
					popoverClass={
						'kubio-background-control-popover kubio-background-popup'
					}
					popoverWidth={ 300 }
					onPopoverOpen={ () => {
						setCurrentVideoPosition( videoDropDownPosition );
					} }
					beforeOptionsButton={
						videoType === 'internal' && (
							<MediaThumbnail
								type="video"
								url={ getValue( 'video.internal.url' ) }
								label={ __( 'Change the video', 'kubio' ) }
								onSelect={ ( media ) =>
									updateValue(
										'video.internal.url',
										media.url
									)
								}
							/>
						)
					}
					popupContent={
						<div
							className={
								'kubio-background-image-settings-container kubio-background-popup__body'
							}
						>
							<ToggleGroup
								value={ getValue( 'video.type' ) }
								onChange={ ( newVideoType ) =>
									updateValue( 'video.type', newVideoType )
								}
								options={ videoTypes }
							/>
							{ videoType === 'internal' && (
								<FocalPointMediaPicker
									types={ [ 'video' ] }
									url={ getValue( 'video.internal.url' ) }
									focalPoint={ videoFocalPoint }
									onChange={ ( newValue ) =>
										onInternalVideoChange( newValue )
									}
									openMediaLabel={ __(
										'Change Video',
										'kubio'
									) }
								/>
							) }
							{ videoType === 'external' && (
								<InputControl
									label={ __( 'YouTube Video', 'kubio' ) }
									value={ getValue( 'video.external.url' ) }
									onChange={ ( newValue ) =>
										updateValue(
											'video.external.url',
											newValue
										)
									}
								/>
							) }
							{ videoType === 'internal' && (
								<>
									<GutentagSelectControl
										label={ __( 'Position', 'kubio' ) }
										value={ currentVideoPosition }
										options={ possibleImagePositions }
										onChange={ ( newValue ) => {
											updateVideoPosition( newValue );
										} }
										allowReset
										onReset={ onReset( 'video.position' ) }
									/>
									{ /* a custom position's sliders under its row, no other level */ }
									{ currentVideoPosition === 'custom' && (
										<>
											<RangeWithUnitControl
												value={
													customVideoPositionLeft
												}
												label={ __( 'Left', 'kubio' ) }
												onChange={ ( event ) =>
													onVideoPositionChange(
														event.value,
														customVideoPositionTop.value
													)
												}
												onReset={ onReset(
													'video.position.x'
												) }
												units={ sizeUnitsOptions }
											/>
											<RangeWithUnitControl
												value={ customVideoPositionTop }
												label={ __( 'Top', 'kubio' ) }
												onChange={ ( event ) =>
													onVideoPositionChange(
														customVideoPositionLeft.value,
														event.value
													)
												}
												onReset={ onReset(
													'video.position.y'
												) }
												units={ sizeUnitsOptions }
											/>
										</>
									) }
								</>
							) }
							{ /* the poster: its thumbnail opens the media library, its reset removes it */ }
							<InlineLabeledControl
								className="kubio-background-compact-row"
								label={ __( 'Video poster', 'kubio' ) }
							>
								<div className="kubio-background-row__triggers">
									<MediaThumbnail
										type="image"
										url={ getValue( 'video.poster.url' ) }
										label={ __(
											'Change the poster',
											'kubio'
										) }
										onSelect={ ( newPoster ) =>
											updateValue( 'video.poster', {
												id: newPoster?.id,
												url: newPoster?.url,
											} )
										}
									/>
									<Button
										icon={ ResetIcon }
										isSmall
										// the resets' look ( the color's, the toggle group's )
										className="kubio-popover-options-icon kubio-color-indicator-popover-reset-icon"
										label={ __(
											'Reset the poster',
											'kubio'
										) }
										onClick={ onReset( 'video.poster' ) }
									/>
								</div>
							</InlineLabeledControl>
							{ /* when the poster shows instead: phones play the video muted, unless they save power or data */ }
							<p className="kubio-background-note">
								<Icon icon={ info } size={ 16 } />
								{ __(
									'Phones play the video muted. With Low Power Mode or data saving on, they show the poster instead.',
									'kubio'
								) }
							</p>
						</div>
					}
				/>
			) }

			{ /*GRADIENT: the gradient's thumbnail ( its presets, P3b ) and its settings' cog ( the bar or the composed
			gradient's settings, P3a / P4 )*/ }
			{ mergedValue.type === BackgroundTypesEnum.GRADIENT && (
				<PopoverOptionsButton
					label={ __( 'Background gradient', 'kubio' ) }
					popoverClass={ 'kubio-background-popup' }
					popoverWidth={ 300 }
					beforeOptionsButton={
						<ThumbnailPopover
							label={ __( 'Pick another gradient', 'kubio' ) }
							// the presets' own look ( the more gradients popup's )
							popoverClass="kubio-gradient-popover"
							style={ {
								backgroundImage: getValue(
									'image.0.source.gradient'
								),
							} }
						>
							{ ( close ) => (
								<ComposedGradientControl
									view="presets"
									source={ getValue( 'image.0.source' ) }
									onPicked={ close }
									// the gradient only: the background color stays the user's ( a mesh's spots go
									// over it )
									onChange={ ( nextSource ) =>
										updateValue(
											'image.0.source',
											nextSource
										)
									}
								/>
							) }
						</ThumbnailPopover>
					}
					popupContent={
						<div className="kubio-background-popup__body">
							<ComposedGradientControl
								view="settings"
								source={ getValue( 'image.0.source' ) }
								onChange={ ( nextSource ) =>
									updateValue( 'image.0.source', nextSource )
								}
							/>
							<GutentagSelectControl
								label={ __( 'Attachment', 'kubio' ) }
								value={ getValue( 'image.0.attachment' ) }
								options={ ImageProperties.attachment }
								onChange={ ( newValue ) =>
									updateValue(
										'image.0.attachment',
										newValue
									)
								}
								allowReset
								onReset={ onReset( 'image.0.attachment' ) }
							/>
						</div>
					}
				/>
			) }

			{ /*GRADIENT TEXT: the background drawn only through the letters*/ }
			{ /* on the text blocks ( and wherever it is already on, so it can be turned off ) */ }
			{ ( bgType === BackgroundTypesEnum.GRADIENT ||
				bgType === BackgroundTypesEnum.IMAGE ) &&
				( TEXT_BLOCKS.has( selectedBlockName ) ||
					getValue( 'clip' ) === 'text' ) && (
					<>
						<ToggleControl
							label={ __(
								'Clip to text (gradient text)',
								'kubio'
							) }
							help={ __(
								'Shows the background only through the text. It spans the whole element, not only the words.',
								'kubio'
							) }
							value={ getValue( 'clip' ) === 'text' }
							onChange={ ( clipped ) => {
								if ( clipped ) {
									updateValue( 'clip', 'text' );
								} else {
									onReset( 'clip' )();
								}
							} }
						/>
					</>
				) }

			{ /*LAYERS OVER THE BACKGROUND: over an image or a gradient ( None drops them )*/ }
			{ isNormalState &&
				// the element's layers, or the ones a block already has ( saved elsewhere, stay editable )
				( get( mergedFilters, 'showLayers' ) ||
					getValue( 'image', [] ).length > 1 ) &&
				( bgType === BackgroundTypesEnum.IMAGE ||
					bgType === BackgroundTypesEnum.GRADIENT ) && (
					<BackgroundLayersRow
						// the swatches draw the layers over the block's own background
						base={ layersBase }
						// the layers are edited on desktop
						media={ currentMedia }
						layers={ getValue( 'image', [] ).slice( 1 ) }
						onChange={ ( next ) =>
							updateValueNoMergeArrays( 'image', [
								get( value, 'image.0', {} ),
								...next,
							] )
						}
					/>
				) }

			{ /*SLIDESHOW: a stack of the slides opens the slides' popup ( P9 )*/ }
			{ mergedValue.type === BackgroundTypesEnum.SLIDESHOW &&
				isNormalState && (
					<RowPopover
						label={ __( 'Slideshow', 'kubio' ) }
						popoverClass="kubio-background-control-popover"
						triggers={
							<ThumbnailStack
								label={ sprintf(
									// translators: %d: the number of slides
									__( 'The slides: %d', 'kubio' ),
									slideshowItems.length
								) }
								swatches={ slideshowItems.map( ( item ) => ( {
									backgroundImage: item.url
										? `url("${ item.url }")`
										: undefined,
								} ) ) }
							/>
						}
					>
						<div className="kubio-background-popup__body">
							{ /* the list as the panel's lists ( SortableCollapseGroupWithData ): its label, the rows, the add button */ }
							{ /* eslint-disable-next-line @wordpress/no-base-control-with-label-without-id */ }
							<BaseControl
								label={
									// translators: the slides of a slider or of a slideshow background: one page or one image each
									__( 'Slides', 'kubio' )
								}
								className="kubio-control"
							>
								<SortableAccordion
									// a slide is added, not duplicated ( the user )
									allowDuplicate={ false }
									items={ slideshowItems }
									tooltip={ false }
									headingRenderer={ ( item, index ) => (
										<span className="kubio-background-slide">
											<MediaThumbnail
												type="image"
												url={ item.url }
												label={ __(
													'Change the image',
													'kubio'
												) }
												onSelect={ ( newValue ) =>
													onSlideImageChange(
														index,
														newValue
													)
												}
											/>
											{ /* the image's file name ( cut with … when long ), the number while it has none */ }
											<span
												className="kubio-background-slide__name"
												title={ fileNameOf( item.url ) }
											>
												{ fileNameOf( item.url ) ||
													sprintf(
														// translators: %s: slide number
														__(
															'Slide %s',
															'kubio'
														),
														item.id
													) }
											</span>
										</span>
									) }
									onSortEnd={ onSlideshowSortEnd }
									onDelete={ removeSlideshowItem }
								/>
								<BaseControl>
									<Button
										isPrimary
										className={
											'kubio-button-group-button sortable-collapse__add-button'
										}
										onClick={ () => addSlideshowItem() }
										icon={ AddItemIcon }
									>
										{ __( 'Add image', 'kubio' ) }
									</Button>
								</BaseControl>
							</BaseControl>

							<GutentagRangeControl
								label={ __( 'Slide duration', 'kubio' ) }
								value={ getValue( 'slideshow.duration.value' ) }
								onChange={ ( newValue ) => {
									onChangeSlideDuration( newValue );
								} }
								onReset={ onReset(
									'slideshow.duration.value'
								) }
								min={ 100 }
								max={ 10000 }
								capMin={ true }
							/>

							<GutentagRangeControl
								label={ __( 'Effect speed', 'kubio' ) }
								value={ getValue( 'slideshow.speed.value' ) }
								onChange={ ( newValue ) =>
									updateValue(
										'slideshow.speed.value',
										newValue
									)
								}
								onReset={ onReset( 'slideshow.speed.value' ) }
								min={ 0 }
								capMin={ true }
								capMax={ true }
								max={ parseInt(
									getValue( 'slideshow.duration.value' )
								) }
							/>
						</div>
					</RowPopover>
				) }
			{ bgIsVideoOrSlideshow && ! isNormalState && (
				<BackgroundDisabledNotice />
			) }
			{ showOverlayOptions && (
				<>
					<SeparatorHorizontalLine />

					<OverlayControl
						localValue={ mergedValue }
						updateState={ onChange }
						updateValue={ updateValue }
						onReset={ onOverlayReset }
					/>

					{ /* a line between the overlay and the pattern, as between the effects' rows */ }
					<SeparatorHorizontalLine />

					{ /* Adrian's background patterns, drawn under the overlay */ }
					<PatternControl
						localValue={ mergedValue }
						updateValue={ updateValue }
						onReset={ onOverlayReset }
					/>
				</>
			) }
		</>
	);
};

const BackgroundDisabledNotice = () => {
	return (
		<ControlNotice
			content={ __(
				'The button can be configured only for the normal state.',
				'kubio'
			) }
		/>
	);
};

const BackgroundControlWithFilters = withFilters(
	'kubio.control.background-control'
)( BackgroundControl );

export {
	BackgroundControlWithFilters as BackgroundControl,
	BackgroundUiUtils,
	OverlayControl,
	MediaThumbnail,
	fileNameOf,
};
