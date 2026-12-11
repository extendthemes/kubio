import { toolbarFactory, ToolbarRegion } from '@kubio/controls';
import { getActiveMediaFromRegistry } from '@kubio/core';
import { BlockIcon } from '@wordpress/block-editor';
import { ToolbarButton } from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import NamesOfBlocks from '../../blocks-list';
import { isMobileMenuVisibleOnMedia } from '../is-mobile-menu-visible';
import { OffscreenOptionsPopover } from '../offscreen/toolbar';

// selects the menu button ( the offscreen block ) holding this content, the button shows its block icon; the menu
// when the button is hidden on this device ( its toolbar would go to the corner of the canvas )
const SelectMenuButton = ( { clientId } ) => {
	const { selectBlock } = useDispatch( 'core/block-editor' );
	const { targetClientId, isMenuButton, icon } = useSelect(
		( select ) => {
			const { getBlockParentsByBlockName, getBlockAttributes } =
				select( 'core/block-editor' );
			const offscreenClientId = getBlockParentsByBlockName(
				clientId,
				NamesOfBlocks.MENU_OFFSCREEN
			).at( -1 );
			const menuClientId = getBlockParentsByBlockName(
				clientId,
				NamesOfBlocks.DROPDOWN_MENU
			).at( -1 );
			const buttonShows =
				! menuClientId ||
				isMobileMenuVisibleOnMedia(
					getBlockAttributes( menuClientId )?.showOffscreenMenuOn,
					getActiveMediaFromRegistry( select )
				);
			const name = buttonShows
				? NamesOfBlocks.MENU_OFFSCREEN
				: NamesOfBlocks.DROPDOWN_MENU;
			return {
				targetClientId: buttonShows ? offscreenClientId : menuClientId,
				isMenuButton: buttonShows,
				icon: select( 'core/blocks' ).getBlockType( name )?.icon,
			};
		},
		[ clientId ]
	);

	if ( ! targetClientId ) {
		return null;
	}

	return (
		<ToolbarButton
			icon={ <BlockIcon icon={ icon } /> }
			label={
				isMenuButton
					? __( 'Select menu button', 'kubio' )
					: __( 'Select menu', 'kubio' )
			}
			onClick={ () => selectBlock( targetClientId ) }
		/>
	);
};

// the offscreen panel content: back to the menu button, and the panel options the menu button toolbar has too
export const Toolbar = toolbarFactory( ( { clientId, name } ) => (
	<>
		<ToolbarRegion name="lead">
			<SelectMenuButton clientId={ clientId } />
		</ToolbarRegion>
		<ToolbarRegion name="content">
			<OffscreenOptionsPopover clientId={ clientId } name={ name } />
		</ToolbarRegion>
	</>
) );
