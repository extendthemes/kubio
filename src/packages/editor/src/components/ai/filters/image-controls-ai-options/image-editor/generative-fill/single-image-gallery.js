import { edit } from '@wordpress/icons';
import { useImageEditorContext } from '../context';
import { Button } from '@wordpress/components';

const SingleImageGallery = ( { image } ) => {
	const { editImageAction, saveNewImage } = useImageEditorContext();
	return (
		<>
			<div className="kubio-ai-image-generator-single-image">
				<img src={ image } alt="" />
				<div className="kubio-ai-image-overlay">
					<Button
						className="kubio-popover-options-button__options-item kubio-popover-options-icon kubio-ai-button-action"
						onClick={ () => {
							const newImage = saveNewImage( image );
							editImageAction( newImage );
						} }
						icon={ edit }
					/>
				</div>
			</div>
		</>
	);
};

export { SingleImageGallery };
