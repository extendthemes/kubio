import { Button, CustomSelectControl } from '@wordpress/components';
import { useGenerativeImageContext } from './generative-image-context';
import { __ } from '@wordpress/i18n';
import { useImageEditorContext } from '../context';
import { redo, undo } from '@wordpress/icons';
import { EraserIcon } from '@kubio/icons';
const options = [
	{
		key: 20,
		name: '20',
		className: 'kubio-ai-stroke-option kubio-ai-stroke-20',
	},
	{
		key: 30,
		name: '30',
		className: 'kubio-ai-stroke-option kubio-ai-stroke-30',
	},
	{
		key: 40,
		name: '40',
		className: 'kubio-ai-stroke-option kubio-ai-stroke-40',
	},
	{
		key: 50,
		name: '50',
		className: 'kubio-ai-stroke-option kubio-ai-stroke-50',
	},
];

const MaskEditorToolbar = () => {
	const {
		undoImageAction,
		redoImageAction,
		setStrokeSize,
		strokeSize,
		paintActions,
		resetCanvasAction,
		imageActions,
	} = useGenerativeImageContext();

	const { onSelectImageAction, currentSelectedImage } =
		useImageEditorContext();

	return (
		<div className="kubio-image-editor-mask-editor-toolbar">
			<div className="kubio-image-editor-toolbar-buttons">
				<Button
					className="kubio-popover-options-button__options-item kubio-popover-options-icon kubio-ai-button-action"
					onClick={ undoImageAction }
					icon={ undo }
					disabled={ ! imageActions.canUndo }
					showTooltip={ true }
					title={ __( 'Undo', 'kubio' ) }
					iconSize={ 24 }
				/>

				<Button
					className="kubio-popover-options-button__options-item kubio-popover-options-icon kubio-ai-button-action"
					onClick={ redoImageAction }
					icon={ redo }
					disabled={ ! imageActions.canRedo }
					showTooltip={ true }
					title={ __( 'Redo', 'kubio' ) }
					iconSize={ 24 }
				/>

				<div className="kubio-ai-h-divider"></div>

				<Button
					className="kubio-popover-options-button__options-item kubio-popover-options-icon kubio-ai-button-action kubio-ai-button-action-revert"
					onClick={ resetCanvasAction }
					icon={ EraserIcon }
					disabled={ ! paintActions.isDirty }
					showTooltip={ true }
					title={ __( 'Clear drawing', 'kubio' ) }
					iconSize={ 16 }
				/>

				<CustomSelectControl
					__nextUnconstrainedWidth
					hideLabelFromVision={ true }
					label="Stroke Size"
					options={ options }
					onChange={ ( { selectedItem } ) => {
						setStrokeSize( selectedItem.key );
					} }
					value={ options.find(
						( option ) => option.key === strokeSize
					) }
				/>

				<div className="kubio-ai-h-divider"></div>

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
		</div>
	);
};

export { MaskEditorToolbar };
