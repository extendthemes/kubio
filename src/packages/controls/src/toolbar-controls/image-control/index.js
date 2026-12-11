import { __ } from '@wordpress/i18n';
import { image } from '@wordpress/icons';
import { MediaPicker } from '../../components';
import { ToolbarPopover } from '../toolbar-popover';

export const ToolbarImageControl = ( { value, onChange, mediaId = null } ) => {
	return (
		<ToolbarPopover
			icon={ image }
			label={ __( 'Image', 'kubio' ) }
			anchorMode="trigger"
		>
			<MediaPicker
				label={ __( 'Image', 'kubio' ) }
				value={ value }
				onChange={ onChange }
				showButton
				buttonLabel={ __( 'Change image', 'kubio' ) }
				mediaId={ mediaId }
			/>
		</ToolbarPopover>
	);
};
