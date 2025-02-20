import { Button } from '@wordpress/components';
import { useImageEditorContext } from '../context';
import { __ } from '@wordpress/i18n';

const SingleImage = ( { image, saveImage, canSave } ) => {
	const { isGenerating } = useImageEditorContext();

	return (
		<div className="kubio-ai-image-generator-single-image">
			<img src={ image[ 'src.medium' ] } alt="" />
			<div className="kubio-ai-image-overlay">
				<Button
					className="kubio-popover-options-button__options-item kubio-popover-options-icon kubio-ai-img-button"
					variant={ 'primary' }
					isBusy={ isGenerating }
					disabled={ isGenerating }
					onClick={ () => {
						saveImage( image.url, true );
					} }
				>
					{ __( 'Use this image', 'kubio' ) }
				</Button>

				<Button
					className="kubio-popover-options-button__options-item kubio-popover-options-icon kubio-ai-button-action"
					onClick={ () => {
						saveImage( image.url );
					} }
					disabled={ ! canSave }
					isBusy={ isGenerating }
				>
					{ canSave
						? __( 'Save for later', 'kubio' )
						: __( 'Saved', 'kubio' ) }
				</Button>
			</div>
		</div>
	);
};

export { SingleImage };
