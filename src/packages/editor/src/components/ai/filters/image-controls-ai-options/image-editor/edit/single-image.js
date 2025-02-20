import { useImageEditorContext } from '../context';
import { Button } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

const SingleImage = () => {
	const { onSelectImageAction, currentSelectedImage } =
		useImageEditorContext();

	return (
		<>
			<div className="kubio-ai-image-editor-img-holder">
				<div className="kubio-ai-image-editor-si-wrapper">
					<span>
						<img src={ currentSelectedImage.filename } alt="" />
					</span>

					<div className="kubio-ai-image-editor-action-overlay">
						<Button
							className="kubio-popover-options-button__options-item kubio-popover-options-icon kubio-ai-img-button"
							variant={ 'primary' }
							onClick={ () => {
								onSelectImageAction(
									currentSelectedImage.filename
								);
							} }
						>
							{ __( 'Use this image', 'kubio' ) }
						</Button>
					</div>
				</div>
			</div>
		</>
	);
};

export { SingleImage };
