import { layoutIcon } from '@kubio/icons';
import {
	TabPanel,
	ToolbarEffectsPopover,
	toolbarFactory,
	ToolbarPopover,
	ToolbarRegion,
	ToolbarStylePopover,
} from '@kubio/controls';
import { ToolbarButton } from '@wordpress/components';
import { image } from '@wordpress/icons';
import { ALLOWED_MEDIA_TYPES } from '../config';
import { useProperties } from '../inspector/content/use-properties';
import {
	GalleryCaptionControls,
	GalleryClickBehaviourControl,
	GalleryColumnsControl,
	GalleryMasonryToggle,
	GalleryShowCaptionToggle,
} from '../inspector/content/gallery-properties';
import { ImageStyleControls } from '../inspector/style/image';
import { CaptionStyleControls } from '../inspector/style/caption';
import { MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';

const ImageManager = ( { imagesIds, imageUrls, onSelect } ) => {
	return (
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
						<ToolbarButton
							icon={ image }
							onClick={ open }
							label={ __( 'Manage images', 'kubio' ) }
						/>
					</>
				) }
			/>
		</MediaUploadCheck>
	);
};

const ImageStyle = () => <ImageStyleControls withHoverEffect={ false } />;

const styleTabs = [
	{
		name: 'image',
		title: __( 'Image', 'kubio' ),
		control: ImageStyle,
	},
	{
		name: 'caption',
		title: __( 'Caption', 'kubio' ),
		control: CaptionStyleControls,
	},
];

export const Toolbar = toolbarFactory( ( { dataHelper } ) => {
	const { imagesIds, imageUrls, onSelect, caption } =
		useProperties( dataHelper );

	return (
		<>
			<ToolbarRegion name="alignLayout">
				<ToolbarPopover
					icon={ layoutIcon }
					label={ __( 'Layout', 'kubio' ) }
				>
					<GalleryColumnsControl />
					<GalleryMasonryToggle />
					<GalleryClickBehaviourControl />
					<GalleryShowCaptionToggle />
					<GalleryCaptionControls />
				</ToolbarPopover>
			</ToolbarRegion>
			<ToolbarRegion name="items">
				<ImageManager
					imagesIds={ imagesIds }
					imageUrls={ imageUrls }
					onSelect={ onSelect }
				/>
			</ToolbarRegion>
			<ToolbarRegion name="styling">
				<ToolbarStylePopover>
					{ /* the caption tab only when the caption is shown ( same as the inspector ) */ }
					{ caption?.enabled ? (
						<TabPanel
							className={ 'kubio-streched-tabs' }
							tabs={ styleTabs }
						>
							{ ( tab ) => {
								const TabControl = tab.control;
								return <TabControl />;
							} }
						</TabPanel>
					) : (
						<ImageStyle />
					) }
				</ToolbarStylePopover>
				{
					// the hover effects are PRO: in free the popover would hold only the PRO link ( the inspector keeps it )
				}
			</ToolbarRegion>
		</>
	);
} );
