import clsx from 'clsx';
import { Spinner as WCSpinner } from '@wordpress/components';
// kubio: removed the useResizeObserver import ( the width comes from the clientWidth prop )
// kubio: the fork's vendored image cropper ( @wordpress/image-cropper is not a WP script and not bundled )
import { ImageCropper as ImageCropperComponent } from '../image-cropper-provider';
import { useImageEditingContext } from './context';
import type { ImageEditorCropperProps } from './types';

export default function ImageCropper( {
	url,
	width,
	height,
	// kubio: the image width measured in the canvas by the image editor
	clientWidth,
	naturalHeight,
	naturalWidth,
	borderProps,
}: ImageEditorCropperProps & { clientWidth?: number | null } ) {
	const { isInProgress, editedUrl, rotation } = useImageEditingContext();
	// kubio start: the measured width, or the natural width, in place of the resize observer
	if ( ! clientWidth ) {
		clientWidth = naturalWidth;
	}
	// kubio end

	// Arithmetic reads an unmeasured width as 0.
	let editedHeight =
		height || ( ( clientWidth as number ) * naturalHeight ) / naturalWidth;

	if ( rotation % 180 === 90 ) {
		editedHeight =
			( ( clientWidth as number ) * naturalWidth ) / naturalHeight;
	}

	// kubio: the crop area alone, no resize listener
	return (
		<div
			className={ clsx(
				'wp-block-image__crop-area',
				borderProps?.className,
				{
					'is-applying': isInProgress,
				}
			) }
			style={ {
				...borderProps?.style,
				// An unmeasured width is left unset.
				width: ( width || clientWidth ) as number | undefined,
				height: editedHeight,
			} }
		>
			<ImageCropperComponent src={ editedUrl || url } />
			{ isInProgress && <WCSpinner /> }
		</div>
	);
}
