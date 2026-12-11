import { BaseControl, Flex, FlexItem } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

import {
	GutentagSelectControl,
	HorizontalTextAlign,
	InlineRichTextWithPath,
	LinkControlWithData,
	MediaPicker,
	PopoverOptionsButton,
	RangeWithUnitControl,
	TextareaControlWithPath,
	ToggleControl,
	ToggleControlWithPath,
	KubioPanelBody,
} from '@kubio/controls';

import { UNSET_VALUE } from '@kubio/constants';
import { useImageSize, withComputedData, WithDataPathTypes } from '@kubio/core';
import { useSelect } from '@wordpress/data';
import { get } from 'lodash';
import { ElementsEnum } from '../../elements';
import { defaultRichTextFormats } from '@kubio/format-library';
import { Dimensions } from './dimensions';
import { useImageAlign } from '../../hooks/use-image-align';
import { useOnSelectImage } from '../../hooks/use-image-editing';

const Panel = ( { computed, ...rest } ) => {
	const {
		url,
		captionEnabled,
		onImageChange,
		imageSizeOptions,
		align,
		sizeSlug,
		maxWidth,
		maxHeight,
	} = computed;

	const { clientData } = rest;

	/**
	  h-dummy-focus-control is added because when you open the popoverOptionsButton the first control is focused.
	  When a slider is focused the tooltip is show, and the tooltip was over the label we added a dummy control to take focus
	 */
	return (
		<KubioPanelBody title={ __( 'Image Properties', 'kubio' ) }>
			<MediaPicker
				label={ __( 'Image', 'kubio' ) }
				value={ url }
				onChange={ onImageChange }
				showButton
				buttonLabel={ __( 'Change image', 'kubio' ) }
				mediaId={ clientData.attributes.id }
			/>
			<HorizontalTextAlign
				label={ __( 'Horizontal align', 'kubio' ) }
				{ ...align }
			/>
			<ToggleControlWithPath
				label={ __( 'Show caption', 'kubio' ) }
				type={ WithDataPathTypes.ATTRIBUTE }
				path="captionEnabled"
			/>
			{ captionEnabled && (
				// a rich text as the canvas caption's ( the same formats ): the plain input showed its html as text and
				// escaped it on typing, the bold and links became visible tags ( image review A2 )
				<InlineRichTextWithPath
					label={ __( 'Caption', 'kubio' ) }
					type={ WithDataPathTypes.ATTRIBUTE }
					path="caption"
					allowedFormats={ defaultRichTextFormats }
				/>
			) }
			<TextareaControlWithPath
				path={ 'alt' }
				type={ WithDataPathTypes.ATTRIBUTE }
				label={ __( 'Alt text', 'kubio' ) }
			/>
			{ sizeSlug?.value && (
				<Flex justify="space-between" expanded={ true }>
					<FlexItem className={ 'image-size-row-dropdown' }>
						<GutentagSelectControl
							label={ __( 'Image size', 'kubio' ) }
							{ ...sizeSlug }
							options={ imageSizeOptions }
						/>
					</FlexItem>
					<FlexItem className={ 'image-size-row-cog' }>
						<PopoverOptionsButton
							label={ '' }
							popoverWidth={ 250 }
							popupContent={
								<>
									<div className="h-dummy-focus-control">
										<BaseControl>
											<ToggleControl />
											<BaseControl />
										</BaseControl>
									</div>
									<RangeWithUnitControl
										label={ __( 'Max width', 'kubio' ) }
										max={ 500 }
										capMin={ true }
										units={ [ 'px' ] }
										{ ...maxWidth }
									/>
									<RangeWithUnitControl
										label={ __( 'Max height', 'kubio' ) }
										path={ 'maxWidth' }
										max={ 500 }
										capMin={ true }
										units={ [ 'px' ] }
										{ ...maxHeight }
									/>
								</>
							}
						/>
					</FlexItem>
				</Flex>
			) }
			<Dimensions />
			<LinkControlWithData />
		</KubioPanelBody>
	);
};
const useComputed = ( dataHelper ) => {
	// the device being edited's alignment ( the style ), not the attribute all devices share
	const alignValue = useImageAlign( dataHelper );
	// the toolbar's handler: the same alt, caption, size and link from either "Change image" ( image review A8 )
	const onImageChange = useOnSelectImage( dataHelper );
	const id = dataHelper.getAttribute( 'id' );

	let imageSizeOptions = useImageSize( id );
	if ( imageSizeOptions.length < 1 ) {
		imageSizeOptions = [
			{ value: 'full', label: __( 'Original Size', 'kubio' ) },
		];
	}

	const image = useSelect(
		( select ) => {
			const { getEntityRecord } = select( 'core' );
			return id ? getEntityRecord( 'postType', 'attachment', id ) : null;
		},
		[ id ]
	);

	const onAlignChange = ( event, options = {} ) => {
		dataHelper.setAttribute( 'align', event, options );
		dataHelper.setStyle( 'textAlign', event, {
			styledComponent: ElementsEnum.OUTER,
			...options,
		} );
	};

	const align = {
		value: alignValue,
		onChange: onAlignChange,
		onReset: () => onAlignChange( '', { unset: true } ),
	};

	const onSlugChange = ( newSize ) => {
		const getUrlForSlug = ( media, sizeSlug ) => {
			return get( media, [
				'media_details',
				'sizes',
				sizeSlug,
				'source_url',
			] );
		};
		const url = getUrlForSlug( image, newSize );
		if ( ! url ) {
			return null;
		}

		dataHelper.setAttributes( {
			url,
			sizeSlug: newSize,
		} );
	};
	const url = dataHelper.getAttribute( 'url' );
	const sizeSlug = {
		//if there is no url then don't show the size property.
		value: url ? dataHelper.getAttribute( 'sizeSlug' ) : null,
		onChange: onSlugChange,
	};

	const useMaxProperty = ( property ) => {
		return {
			value: dataHelper.getStyle( property, null, {
				styledComponent: ElementsEnum.IMAGE,
			} ),
			onReset: () => {
				dataHelper.setStyle( property, UNSET_VALUE, {
					styledComponent: ElementsEnum.IMAGE,
				} );
				dataHelper.setStyle( property, UNSET_VALUE, {
					styledComponent: ElementsEnum.FRAME_CONTAINER,
				} );
			},
			onChange: ( newValue ) => {
				dataHelper.setStyle( property, newValue, {
					styledComponent: ElementsEnum.IMAGE,
				} );
				dataHelper.setStyle( property, newValue, {
					styledComponent: ElementsEnum.FRAME_CONTAINER,
				} );
			},
		};
	};

	const maxWidth = useMaxProperty( 'maxWidth' );
	const maxHeight = useMaxProperty( 'maxHeight' );

	return {
		url,
		caption: dataHelper.getAttribute( 'caption' ),
		captionEnabled: dataHelper.getAttribute( 'captionEnabled' ),
		imageSizeOptions,
		onImageChange,
		align,
		sizeSlug,
		maxHeight,
		maxWidth,
	};
};
const PanelWithData = withComputedData( useComputed )( Panel );

export default PanelWithData;
