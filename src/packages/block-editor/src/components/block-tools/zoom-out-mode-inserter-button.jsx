import clsx from 'clsx';
// kubio: the hover state ( the fork's zoom-out-mode-inserters.jsx still passes isVisible )
import { useState } from '@wordpress/element';
import { Button } from '@wordpress/components';
import { plus } from '@wordpress/icons';
import { _x } from '@wordpress/i18n';

// kubio start: isVisible + the hover state ( zoom-out-mode-inserters.jsx renders a button per gap, hidden until
// visible, see style.scss )
function ZoomOutModeInserterButton( { isVisible, onClick } ) {
	const [
		zoomOutModeInserterButtonHovered,
		setZoomOutModeInserterButtonHovered,
	] = useState( false );
	// kubio end

	return (
		<Button
			variant="primary"
			icon={ plus }
			size="compact"
			className={ clsx(
				'block-editor-button-pattern-inserter__button',
				'block-editor-block-tools__zoom-out-mode-inserter-button',
				// kubio start: the is-visible class
				{
					'is-visible': isVisible || zoomOutModeInserterButtonHovered,
				}
				// kubio end
			) }
			onClick={ onClick }
			// kubio start: track the hover
			onMouseOver={ () => {
				setZoomOutModeInserterButtonHovered( true );
			} }
			onMouseOut={ () => {
				setZoomOutModeInserterButtonHovered( false );
			} }
			// kubio end
			label={ _x(
				'Add pattern',
				'Generic label for pattern inserter button'
			) }
		/>
	);
}

export default ZoomOutModeInserterButton;
