import { starFilled } from '@wordpress/icons';
import { withColibriPath } from '@kubio/core';

import { __ } from '@wordpress/i18n';
import { IconListPopupContent } from '../../components/icon-picker';
import { ToolbarPopover } from '../toolbar-popover';
import { useRef } from '@wordpress/element';

export const ToolbarIconControl = ( { value, onChange } ) => {
	const ref = useRef();

	return (
		<ToolbarPopover
			icon={ starFilled }
			label={ __( 'Icon picker', 'kubio' ) }
			classNameBase={ 'kubio-icon-picker-toolbar' }
			popupRef={ ref }
			// the icon grid ( 617px ) and the library list set the width, like the sidebar icon picker
			size="auto"
			// the icons list scrolls itself
			scrollable={ false }
		>
			<IconListPopupContent
				onChange={ ( ...args ) => {
					onChange( ...args );
					ref.current?.close();
				} }
				value={ value }
				listHeight={ 375 }
			/>
		</ToolbarPopover>
	);
};

export const ToolbarIconControlWithPath = withColibriPath( ToolbarIconControl );
