import { Button } from '@wordpress/components';
import { useImageEditorContext } from '../context';
import { __ } from '@wordpress/i18n';
import classnames from 'classnames';

const SingleImage = ( { image, grid = 4 } ) => {
	const { onSelectImageAction, editImageAction } = useImageEditorContext();

	return (
		<div
			className={ classnames(
				'kubio-ai-image-generator-single-image',
				`kubio-ai-single-image-grid-${ grid }`
			) }
		>
			<img src={ image.filename } alt="" />
			<div className="kubio-ai-image-overlay">
				<Button
					className="kubio-popover-options-button__options-item kubio-popover-options-icon kubio-ai-img-button"
					variant={ 'primary' }
					onClick={ () => {
						onSelectImageAction( image.filename );
					} }
				>
					{ __( 'Use this image', 'kubio' ) }
				</Button>

				<Button
					className="kubio-popover-options-button__options-item kubio-popover-options-icon kubio-ai-button-action"
					onClick={ () => {
						editImageAction( image );
					} }
				>
					{ __( 'Edit', 'kubio' ) }
				</Button>
			</div>
		</div>
	);
};

export { SingleImage };
