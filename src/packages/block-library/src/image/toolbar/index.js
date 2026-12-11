import {
	toolbarFactory,
	ToolbarAlignControl,
	ToolbarImageControl,
	ToolbarLinkControl,
	ToolbarPopover,
	ToolbarRegion,
} from '@kubio/controls';
import { Slot, ToolbarButton } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { aspectRatio, crop } from '@wordpress/icons';
import { ElementsEnum } from '../elements';
import { Dimensions } from '../inspector/content/dimensions';
import { useOnSelectImage } from '../hooks/use-image-editing';
import { useImageAlign } from '../hooks/use-image-align';

export const Toolbar = toolbarFactory( ( { dataHelper, imageEditing } ) => {
	const {
		isEditingImage,
		setIsEditingImage,
		naturalSize,
		onStartCropping,
		cropControlsSlot,
	} = imageEditing;

	const value = useImageAlign( dataHelper );
	const id = dataHelper.getAttribute( 'id' );

	const onSelectImage = useOnSelectImage( dataHelper );
	const canEditImage =
		!! id && !! naturalSize.naturalWidth && !! naturalSize.naturalHeight;

	const onChange = ( newAlign ) => {
		const align = newAlign ? newAlign : 'none';

		dataHelper.setAttribute( 'align', align );
		dataHelper.setStyle( 'textAlign', align, {
			styledComponent: ElementsEnum.OUTER,
		} );
	};

	return (
		<>
			<ToolbarRegion name="alignLayout">
				<ToolbarAlignControl
					value={ value }
					onChange={ onChange }
					alignType={ ToolbarAlignControl.TYPES.CONTAINER }
				/>
				{ /* the Content tab's Dimensions ( ratio, width, height, scale, focal point ), on the device being edited */ }
				<ToolbarPopover
					label={ __( 'Dimensions', 'kubio' ) }
					icon={ aspectRatio }
					classNameBase="kubio-image-dimensions-popover"
				>
					<Dimensions withSeparator={ false } />
				</ToolbarPopover>
			</ToolbarRegion>
			{ /* the image is what the block is: first, like the heading level */ }
			<ToolbarRegion name="type">
				{ ! isEditingImage && (
					<ToolbarImageControl
						value={ dataHelper.getAttribute( 'url' ) }
						onChange={ onSelectImage }
						mediaId={ id }
					/>
				) }
			</ToolbarRegion>
			<ToolbarRegion name="content">
				{ canEditImage && (
					<ToolbarButton
						onClick={
							isEditingImage
								? () => setIsEditingImage( false )
								: onStartCropping
						}
						icon={ crop }
						label={ __( 'Crop', 'kubio' ) }
						isPressed={ isEditingImage }
					/>
				) }
				{ /* the crop tools, filled by the image editor: right after the crop button, on the item band */ }
				{ isEditingImage && (
					<div
						className="kubio-toolbar-item-group"
						role="group"
						aria-label={ __( 'Crop', 'kubio' ) }
					>
						<Slot name={ cropControlsSlot } />
					</div>
				) }
				<ToolbarLinkControl />
			</ToolbarRegion>
		</>
	);
} );
