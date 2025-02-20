import { chevronLeftSmall, chevronRightSmall } from '@wordpress/icons';
import { useImageEditorContext } from '../context';
import { Button } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { EDITOR_SECTIONS } from '../image-editor-data';

const ViewSingleImage = () => {
	const {
		onSelectImageAction,
		backToSection,
		currentSelectedImage,
		prevImageAction,
		nextImageAction,
	} = useImageEditorContext();

	return (
		<>
			<div className="kubio-ai-image-editor-action-top-bar">
				<Button
					className="kubio-popover-options-button__options-item kubio-popover-options-icon kubio-ai-button-action kubio-ai-button-action-back"
					onClick={ () => {
						backToSection( EDITOR_SECTIONS.generate );
					} }
					icon={ chevronLeftSmall }
				>
					{ __( 'Back', 'kubio' ) }
				</Button>

				<Button
					className="kubio-popover-options-button__options-item kubio-popover-options-icon kubio-ai-img-button"
					variant={ 'primary' }
					onClick={ () => {
						onSelectImageAction( currentSelectedImage.filename );
					} }
				>
					{ __( 'Use this image', 'kubio' ) }
				</Button>
			</div>

			<div className="kubio-ai-image-editor-img-holder">
				<Button
					className="kubio-popover-options-button__options-item kubio-popover-options-icon kubio-ai-button kubio-ai-nav kubio-ai-prev"
					onClick={ () => {
						prevImageAction( currentSelectedImage.filename );
					} }
					icon={ chevronLeftSmall }
				>
					{ __( 'prev', 'kubio' ) }
				</Button>
				<img src={ currentSelectedImage.filename } alt="" />

				<Button
					className="kubio-popover-options-button__options-item kubio-popover-options-icon kubio-ai-button kubio-ai-nav kubio-ai-next"
					onClick={ () => {
						nextImageAction( currentSelectedImage.filename );
					} }
					icon={ chevronRightSmall }
				>
					{ __( 'next', 'kubio' ) }
				</Button>
			</div>
		</>
	);
};

export { ViewSingleImage };
