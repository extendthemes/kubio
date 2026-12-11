import { MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';
import { BaseControl, Button } from '@wordpress/components';
import { compose } from '@wordpress/compose';
import { __ } from '@wordpress/i18n';

import {
	GutentagSelectControl,
	HorizontalTextAlignControlWithPath,
	KubioPanelBody,
	RangeWithPath,
	SelectControlWithPath,
	SeparatorHorizontalLine,
	ToggleControlWithPath,
	VerticalAlignControlWithPath,
} from '@kubio/controls';

import { withComputedData, WithDataPathTypes } from '@kubio/core';
import { ProMoreOptions, withCurrentOption } from '@kubio/pro';
import { ElementsEnum } from '../../blocks/gallery/elements';

import {
	ALLOWED_MEDIA_TYPES,
	captionPositionOptions,
	captionPositionValues,
	clickTypeOptions,
	imagePlaceholderSizeOptions,
	imageSizeOptions,
} from '../../config';

import { useProperties } from './use-properties';

const GalleryColumnsControl = () => (
	<RangeWithPath
		label={ __( 'Number of columns', 'kubio' ) }
		min={ 1 }
		max={ 12 }
		capMax
		type={ WithDataPathTypes.PROP }
		path="columns"
		media={ 'current' }
	/>
);

const GalleryMasonryToggle = () => (
	<>
		<ToggleControlWithPath
			label={
				// translators: a toggle: masonry layout, a staggered grid where items have different heights ( Pinterest style )
				__( 'Use masonry', 'kubio' )
			}
			type={ WithDataPathTypes.PROP }
			path="showMasonry"
		/>
		<ProMoreOptions
			label={ __( 'More gallery options in PRO', 'kubio' ) }
			urlArgs={ { source: 'gallery', content: 'gallery-options' } }
		/>
	</>
);

const GalleryClickBehaviourControl = withComputedData( ( dataHelper ) => ( {
	clickBehaviour: dataHelper.getProp( 'clickBehaviour' ),
} ) )( ( { computed } ) => (
	<>
		<SelectControlWithPath
			label={ __( 'Click behaviour', 'kubio' ) }
			type={ WithDataPathTypes.PROP }
			options={ withCurrentOption(
				clickTypeOptions,
				computed.clickBehaviour
			) }
			path="clickBehaviour"
			footer={
				<ProMoreOptions
					label={ __( 'More click options in PRO', 'kubio' ) }
					urlArgs={ {
						source: 'gallery',
						content: 'click-behaviour',
					} }
				/>
			}
		/>
	</>
) );

const GalleryShowCaptionToggle = () => (
	<ToggleControlWithPath
		label={ __( 'Show caption', 'kubio' ) }
		type={ WithDataPathTypes.PROP }
		path="caption.enabled"
	/>
);

const GalleryCaptionControls_ = ( { computed } ) => {
	const { caption } = computed;

	if ( ! caption?.enabled ) {
		return null;
	}

	return (
		<>
			<SelectControlWithPath
				label={ __( 'Caption position', 'kubio' ) }
				type={ WithDataPathTypes.PROP }
				options={ captionPositionOptions }
				path="caption.position"
			/>

			{ ( caption?.position === captionPositionValues.over ||
				caption?.position === captionPositionValues.over_on_hover ) && (
				<VerticalAlignControlWithPath
					label={ __( 'Vertical align', 'kubio' ) }
					path="caption.verticalAlign"
					type={ WithDataPathTypes.PROP }
				/>
			) }

			<HorizontalTextAlignControlWithPath
				label={ __( 'Text align', 'kubio' ) }
				path="textAlign"
				useContentAlignIcons={ false }
				type={ WithDataPathTypes.STYLE }
				style={ ElementsEnum.CAPTION }
			/>
		</>
	);
};

// the caption settings, shown only when the caption is enabled ( inspector and toolbar )
const GalleryCaptionControls = withComputedData( ( dataHelper ) => ( {
	caption: dataHelper.getProp( 'caption' ),
} ) )( GalleryCaptionControls_ );

const Panel = ( { computed } ) => {
	const { onSelect, imagesIds, imageUrls, sizeProps, hasPlaceholders } =
		computed;

	return (
		<KubioPanelBody title={ __( 'Gallery Properties', 'kubio' ) }>
			<BaseControl>
				<MediaUploadCheck>
					<MediaUpload
						onSelect={ onSelect }
						allowedTypes={ ALLOWED_MEDIA_TYPES }
						accept="image/*"
						multiple={ true }
						gallery={ true }
						value={ imagesIds }
						urls={ imageUrls }
						render={ ( { open } ) => (
							<>
								<Button
									isPrimary
									onClick={ open }
									className={ 'kubio-button-100' }
								>
									{ __( 'Manage images', 'kubio' ) }
								</Button>
							</>
						) }
					/>
				</MediaUploadCheck>
			</BaseControl>

			<SeparatorHorizontalLine />

			<GalleryColumnsControl />

			<SeparatorHorizontalLine />

			<GalleryMasonryToggle />

			<GutentagSelectControl
				label={ __( 'Image size', 'kubio' ) }
				{ ...sizeProps }
				options={
					hasPlaceholders
						? imagePlaceholderSizeOptions
						: imageSizeOptions
				}
			/>

			<GalleryClickBehaviourControl />

			<SeparatorHorizontalLine />

			<GalleryShowCaptionToggle />

			<GalleryCaptionControls />
		</KubioPanelBody>
	);
};

const composed = compose( withComputedData( useProperties ) );

const GalleryProperties = composed( Panel );
export {
	GalleryProperties,
	GalleryColumnsControl,
	GalleryMasonryToggle,
	GalleryClickBehaviourControl,
	GalleryShowCaptionToggle,
	GalleryCaptionControls,
};
