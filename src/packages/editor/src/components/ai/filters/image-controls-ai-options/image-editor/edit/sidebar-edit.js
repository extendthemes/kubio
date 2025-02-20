import { Button, Dashicon } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { chevronLeftSmall } from '@wordpress/icons';
import { useImageEditorContext } from '../context';
import { EDITOR_SECTIONS } from '../image-editor-data';

const SidebarEdit = () => {
	const { backToSection } = useImageEditorContext();
	return (
		<>
			<Button
				className="kubio-popover-options-button__options-item kubio-popover-options-icon kubio-ai-button-action kubio-ai-button-action-back"
				onClick={ () => {
					backToSection( EDITOR_SECTIONS.generate );
				} }
				icon={ chevronLeftSmall }
			>
				{ __( 'Generate an image', 'kubio' ) }
			</Button>

			<Button
				className="kubio-popover-options-button__options-item kubio-popover-options-icon kubio-ai-button-edit-action kubio-ai-button-edit-action-first"
				onClick={ () => {
					backToSection( EDITOR_SECTIONS.generativeFill );
				} }
				icon={ <Dashicon icon="admin-appearance" /> }
			>
				<div className="kubio-ai-button-edit-action-content">
					<h3>{ __( 'Generative Fill', 'kubio' ) }</h3>
					<p>
						{ __(
							'Use the brush to highlight an area of the image and specify the changes you want for that area.',
							'kubio'
						) }
					</p>
				</div>
			</Button>

			<Button
				className="kubio-popover-options-button__options-item kubio-popover-options-icon kubio-ai-button-edit-action"
				onClick={ () => {
					backToSection( EDITOR_SECTIONS.variations );
				} }
				icon={ <Dashicon icon="format-gallery" /> }
			>
				<div className="kubio-ai-button-edit-action-content">
					<h3>{ __( 'Variations', 'kubio' ) }</h3>
					<p>
						{ __(
							'Describe the changes you would like to make for the current image.',
							'kubio'
						) }
					</p>
				</div>
			</Button>
		</>
	);
};

export { SidebarEdit };
