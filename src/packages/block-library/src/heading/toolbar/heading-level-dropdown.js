/**
 * WordPress dependencies
 */
import { ToolbarDropdownMenu } from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';
import { useToolbarMenuPlacement } from '@kubio/controls';

/**
 * Internal dependencies
 */
import HeadingLevelIcon from './heading-level-icon';

const HEADING_LEVELS = [ 1, 2, 3, 4, 5, 6 ];

const POPOVER_PROPS = {
	className: 'block-library-heading-level-dropdown',
};

/** @typedef {import('@wordpress/element').WPComponent} WPComponent */

/**
 * Normalize heading level value to numeric format.
 *
 * @param {number|string} level The heading level (1-6 or 'h1'-'h6').
 *
 * @return {number} The normalized heading level.
 */
function normalizeHeadingLevel( level ) {
	if ( typeof level === 'string' && level.toLowerCase().startsWith( 'h' ) ) {
		return parseInt( level.substring( 1 ), 10 );
	}
	return parseInt( level, 10 );
}

/**
 * Dropdown for selecting a heading level (1 through 6).
 *
 * @param {Object}   props               Component props.
 * @param {number}   props.selectedLevel The chosen heading level.
 * @param {Function} props.onChange      Callback to run when the toolbar
 *                                       value is changed.
 *
 * @return {WPComponent} The toolbar.
 */
export default function HeadingLevelDropdown( { selectedLevel, onChange } ) {
	const normalizedLevel = normalizeHeadingLevel( selectedLevel );
	const isStringFormat =
		typeof selectedLevel === 'string' &&
		selectedLevel.toLowerCase().startsWith( 'h' );
	// the toolbar popovers' auto placement ( above the toggle first )
	const menuPlacement = useToolbarMenuPlacement( {
		key: 'heading-level',
		itemCount: HEADING_LEVELS.length,
		popoverProps: POPOVER_PROPS,
	} );

	return (
		<ToolbarDropdownMenu
			popoverProps={ menuPlacement.popoverProps }
			toggleProps={ menuPlacement.toggleProps }
			icon={ <HeadingLevelIcon level={ normalizedLevel } /> }
			label={ __( 'Change heading level', 'kubio' ) }
			controls={ HEADING_LEVELS.map( ( targetLevel ) => {
				{
					const isActive = targetLevel === normalizedLevel;

					return {
						icon: (
							<HeadingLevelIcon
								level={ targetLevel }
								isPressed={ isActive }
							/>
						),
						label: sprintf(
							// translators: %d: heading level e.g: "1", "2", "3"
							__( 'Heading %d', 'kubio' ),
							targetLevel
						),
						isActive,
						onClick() {
							onChange(
								isStringFormat
									? `h${ targetLevel }`
									: targetLevel
							);
						},
					};
				}
			} ) }
		/>
	);
}
