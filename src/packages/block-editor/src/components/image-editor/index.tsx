import { ToolbarGroup, ToolbarItem } from '@wordpress/components';
import deprecated from '@wordpress/deprecated';
// kubio start: the fork's vendored image cropper ( @wordpress/image-cropper is not a WP script and not bundled ), the block edit context and useMemo for the canvas image width
import { ImageCropperProvider } from '../image-cropper-provider';
import { useMemo } from '@wordpress/element';
import { useBlockEditContext } from '../block-edit';
// kubio end
import AspectRatioDropdown from './aspect-ratio-dropdown';
import BlockControls from '../block-controls';
import ImageEditingProvider from './context';
import Cropper from './cropper';
import ZoomDropdown from './zoom-dropdown';
import RotationButton from './rotation-button';
import FormControls from './form-controls';
import type { ImageEditorProps } from './types';

/**
 * @deprecated since 7.1. The Media Editor modal is now the default crop
 * experience for core blocks. This component (exported as
 * `__experimentalImageEditor`) will be removed in a future major release.
 *
 * @param      root0                 Component props.
 * @param      root0.id              Media attachment ID.
 * @param      root0.url             Media URL.
 * @param      root0.width           Rendered image width.
 * @param      root0.height          Rendered image height.
 * @param      root0.clientWidth     Rendered image width in the canvas ( kubio ).
 * @param      root0.naturalHeight   Natural image height.
 * @param      root0.naturalWidth    Natural image width.
 * @param      root0.onSaveImage     Callback to save image attributes.
 * @param      root0.onFinishEditing Callback when editing finishes.
 * @param      root0.borderProps     Border classes and styles.
 */
export default function ImageEditor( {
	id,
	url,
	width,
	height,
	// kubio: the rendered image width, passed by Kubio blocks
	clientWidth,
	naturalHeight,
	naturalWidth,
	onSaveImage,
	onFinishEditing,
	borderProps,
}: ImageEditorProps & { clientWidth?: number } ) {
	deprecated( 'wp.blockEditor.__experimentalImageEditor', {
		since: '7.1',
		hint: 'The Media Editor modal is now the default crop experience for core blocks. This component will be removed in a future major release.',
	} );
	// kubio start: the width of the block's image in the canvas iframe, when not passed
	const { clientId } = useBlockEditContext();

	const realClientWidth = useMemo( () => {
		if ( clientWidth ) {
			return clientWidth;
		}
		//can't use userOwnerDocument as it creates a dependency loop
		const iframe = document.querySelector( 'iframe' );
		const ownerDocument = iframe?.contentWindow?.document;
		if ( ! ownerDocument ) {
			return null;
		}
		const node = ownerDocument.querySelector< HTMLElement >(
			`[data-block="${ clientId }"] img`
		);
		if ( ! node ) {
			return null;
		}
		return node.offsetWidth;
	}, [] ); // eslint-disable-line react-hooks/exhaustive-deps
	// kubio end

	return (
		<ImageCropperProvider>
			<ImageEditingProvider
				id={ id }
				url={ url }
				naturalWidth={ naturalWidth }
				naturalHeight={ naturalHeight }
				onSaveImage={ onSaveImage }
				onFinishEditing={ onFinishEditing }
			>
				<Cropper
					borderProps={ borderProps }
					url={ url }
					width={ width }
					height={ height }
					// kubio: the canvas image width
					clientWidth={ realClientWidth }
					naturalHeight={ naturalHeight }
					naturalWidth={ naturalWidth }
				/>
				<BlockControls>
					<ToolbarGroup>
						<ZoomDropdown />
						<ToolbarItem>
							{ ( toggleProps ) => (
								<AspectRatioDropdown
									toggleProps={ toggleProps }
								/>
							) }
						</ToolbarItem>
						<RotationButton />
					</ToolbarGroup>
					<ToolbarGroup>
						<FormControls />
					</ToolbarGroup>
				</BlockControls>
			</ImageEditingProvider>
		</ImageCropperProvider>
	);
}
