import {
	BoxShadowWithPath,
	GutentagSelectControl,
	MediaPicker,
	SelectControlWithPath,
	SeparatorHorizontalLine,
	ToggleGroupWithPath,
	toolbarFactory,
	ToolbarPopover,
	ToolbarRegion,
} from '@kubio/controls';
import { layoutIcon, styleBrushIcon } from '@kubio/icons';
import { __ } from '@wordpress/i18n';
import { image, video } from '@wordpress/icons';
import {
	DisplayAsControl,
	useComputed,
} from '../inspector/content/video-options';
import PosterImageOptions from '../inspector/content/poster-image';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import { properties } from '../config';
import { BaseControl, Button } from '@wordpress/components';
import { ElementsEnum } from '../elements';

export const BaseToolbar = toolbarFactory( ( { computed } ) => {
	const {
		VideoPicker,
		displayAs,
		selectInner,
		videoCategory,
		imageOptions,
		imageSizeOptions,
		posterSlugOptions,
		playAction,
	} = computed;

	const displayPosterImage =
		displayAs.value === properties.videoDisplayValues.POSTER_IMAGE ||
		( displayAs.value === properties.videoDisplayValues.VIDEO &&
			videoCategory === properties.videoCategorysValues.INTERNAL );

	return (
		<>
			<ToolbarRegion name="alignLayout">
				<ToolbarPopover
					label={ __( 'Layout', 'kubio' ) }
					icon={ layoutIcon }
				>
					<SelectControlWithPath
						label={ __( 'Aspect ratio', 'kubio' ) }
						type={ WithDataPathTypes.ATTRIBUTE }
						options={ properties.aspectRatioOptions }
						path="aspectRatio"
					/>
				</ToolbarPopover>
			</ToolbarRegion>
			<ToolbarRegion name="content">
				<ToolbarPopover
					icon={ video }
					label={ __( 'Video settings', 'kubio' ) }
					classNameBase="kubio-video-toolbar"
				>
					<DisplayAsControl displayAs={ displayAs } />

					<ToggleGroupWithPath
						label={ __( 'Video type', 'kubio' ) }
						options={ properties.videoCategory.options }
						type={ WithDataPathTypes.ATTRIBUTE }
						path="videoCategory"
					/>

					<BaseControl>
						<VideoPicker />
					</BaseControl>

					{ displayAs.value ===
						properties.videoDisplayValues.POSTER_IMAGE && (
						<>
							<SeparatorHorizontalLine />
							<PosterImageOptions
								imageOptions={ imageOptions }
								imageSizeOptions={ imageSizeOptions }
								posterSlugOptions={ posterSlugOptions }
								withPicker={ false }
							/>
						</>
					) }

					{ ( displayAs.value ===
						properties.videoDisplayValues.POSTER_IMAGE ||
						displayAs.value ===
							properties.videoDisplayValues
								.ICON_WITH_LIGHTBOX ) && (
						<>
							<SeparatorHorizontalLine />
							<div className="video-options-customize-play__container">
								<Button
									isPrimary
									onClick={ selectInner }
									className={
										'kubio-button-100 inner-block-button '
									}
								>
									{ playAction ===
										properties.posterPlayActionValues
											.BUTTON &&
									displayAs.value ===
										properties.videoDisplayValues
											.POSTER_IMAGE
										? __( 'Customize play button', 'kubio' )
										: __( 'Customize play icon', 'kubio' ) }
								</Button>
							</div>
						</>
					) }
				</ToolbarPopover>
				{ displayPosterImage && (
					<ToolbarPopover
						icon={ image }
						label={ __( 'Poster image settings', 'kubio' ) }
						classNameBase="kubio-video-poster-toolbar"
					>
						{ displayAs.value ===
							properties.videoDisplayValues.VIDEO && (
							<>
								<MediaPicker
									showButton
									buttonLabel={ __(
										'Change poster image',
										'kubio'
									) }
									mediaType={ 'image' }
									withReset
									label={ __( 'Poster image', 'kubio' ) }
									{ ...imageOptions }
								/>
								{ imageSizeOptions.length > 0 && (
									<GutentagSelectControl
										label={ __( 'Dimension', 'kubio' ) }
										options={ imageSizeOptions }
										{ ...posterSlugOptions }
									/>
								) }
							</>
						) }

						{ displayAs.value ===
							properties.videoDisplayValues.POSTER_IMAGE && (
							<>
								<PosterImageOptions
									imageOptions={ imageOptions }
									imageSizeOptions={ imageSizeOptions }
									posterSlugOptions={ posterSlugOptions }
									withSettings={ false }
								/>
							</>
						) }
					</ToolbarPopover>
				) }
			</ToolbarRegion>
			<ToolbarRegion name="styling">
				<ToolbarPopover
					icon={ styleBrushIcon }
					label={ __( 'Style', 'kubio' ) }
				>
					<BoxShadowWithPath
						label={ __( 'Box shadow', 'kubio' ) }
						style={ ElementsEnum.OUTER }
						type={ WithDataPathTypes.STYLE }
						path={ 'boxShadow' }
					/>
				</ToolbarPopover>
			</ToolbarRegion>
		</>
	);
} );

export const Toolbar = withComputedData( useComputed )( BaseToolbar );
