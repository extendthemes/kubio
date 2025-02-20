import { ToggleControl } from '@kubio/controls';
import { useDispatch, useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import { EASY_MODE_VALUES } from '@kubio/constants';
import './block-more-option-filter';

const EasyModeToggle = () => {
	const { kubioEditorMode } = useSelect( ( select ) => {
		const { getKubioEditorMode } = select( 'kubio/edit-site' );
		return {
			kubioEditorMode: getKubioEditorMode(),
		};
	} );

	const { setKubioEditorMode } = useDispatch( 'kubio/edit-site' );

	const onEasyModeChange = ( newValue ) => {
		setKubioEditorMode(
			newValue ? EASY_MODE_VALUES.full : EASY_MODE_VALUES.simple
		);
	};

	return (
		<div className="kubio-easy-mode-toggle">
			<ToggleControl
				label={ __( 'Advanced Mode', 'kubio' ) }
				value={ kubioEditorMode === EASY_MODE_VALUES.full }
				onChange={ onEasyModeChange }
			/>
		</div>
	);
};

export { EasyModeToggle, EASY_MODE_VALUES };
