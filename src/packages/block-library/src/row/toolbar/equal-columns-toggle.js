import { ToggleGroupWithPath, ToolbarPopover, UIUtils } from '@kubio/controls';
import { __ } from '@wordpress/i18n';
import { grid } from '@wordpress/icons';

/**
 * The columns per row of a row with equal width columns, in a toolbar popover ( user, 2026-11-16: "columns per row,
 * make it popover" ): the inspector's control ( row/inspector/content/layout.js ), on the current device. Also on the
 * section, column and pricing table toolbars, with the row's data helper.
 *
 * @param {Object} props
 * @param {Object} props.dataHelper The row's data helper.
 * @return {Element|null} The toolbar popover.
 */
const EqualColumnsToggle = ( { dataHelper } ) => {
	if ( ! dataHelper.getProp( 'layout.equalWidth' ) ) {
		return null;
	}

	return (
		<ToolbarPopover
			icon={ grid }
			label={ __( 'Columns per row', 'kubio' ) }
			size="small"
		>
			<ToggleGroupWithPath
				dataHelper={ dataHelper }
				options={ UIUtils.itemsPerRowOptions }
				label={ __( 'Columns per row', 'kubio' ) }
				type="prop"
				path="layout.itemsPerRow"
				media={ 'current' }
			/>
		</ToolbarPopover>
	);
};

export { EqualColumnsToggle };
