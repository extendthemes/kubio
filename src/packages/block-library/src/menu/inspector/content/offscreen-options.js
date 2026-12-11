import { PanelWrapper } from '../../../common/components/panel-wrapper';
import {
	GradientColorPickerWithPath,
	KubioPanelBody,
	RangeWithUnitWithPath,
	SelectControlWithPath,
} from '@kubio/controls';
import {
	useActiveMedia,
	withComputedData,
	WithDataPathTypes,
	WithNoAncestorContext,
} from '@kubio/core';
import { DataHelperContextFromClientId } from '@kubio/inspectors';
import { AvailableInPro } from '@kubio/pro';
import { BaseControl, Button } from '@wordpress/components';
import { compose } from '@wordpress/compose';
import { useDispatch, useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import {
	SHOW_OFFSCREEN_MENU_ON_OPTIONS,
	SHOW_OFFSCREEN_MENU_ON_VALUES,
} from '../../dropdown-menu/config';
import { useOffscreenContext } from '../../dropdown-menu/offscreen-menu-context';
import { isMobileMenuVisibleOnMedia } from '../../is-mobile-menu-visible';
import { ElementsEnum } from '../../offscreen/elements';
import NamesOfBlocks from '../../../blocks-list';

const OffScreenOptions_ = ( { menuClientId, computed, withPanel = true } ) => {
	const { dropDownMenuDataHelper } = computed;

	const {
		displayOffScreen: isOffScreenVisible,
		toggleDisplayOffscreen: setShowOffscreenMenu,
	} = useOffscreenContext();
	const { getBlockOrder, getBlock } = useSelect( ( select ) => {
		const store = select( 'core/block-editor' );

		return {
			getBlockOrder: store.getBlockOrder,
			getBlock: store.getBlock,
		};
	}, [] );
	const { selectBlock } = useDispatch( 'core/block-editor' );
	const activeMedia = useActiveMedia();

	const toggleOffscreen = () => {
		const nextValue = ! isOffScreenVisible;

		let selectionId;
		const dropdownClientId = dropDownMenuDataHelper.clientId;
		const offscreenMenuClientId = getBlockOrder( dropdownClientId )
			.map( ( clientId ) => getBlock( clientId ) )
			.find(
				( block ) => block.name === NamesOfBlocks.MENU_OFFSCREEN
			)?.clientId;
		if ( ! nextValue ) {
			// back to the menu button when it shows on this device, else to the menu
			const buttonShows = isMobileMenuVisibleOnMedia(
				dropDownMenuDataHelper.getAttribute( 'showOffscreenMenuOn' ),
				activeMedia
			);
			selectionId =
				( buttonShows && offscreenMenuClientId ) || dropdownClientId;
		} else {
			// the panel content: its toolbar sits on the open panel ( the menu button is hidden on desktop, its
			// toolbar went to the corner of the canvas )
			selectionId =
				getBlockOrder( offscreenMenuClientId ).find(
					( clientId ) =>
						getBlock( clientId )?.name ===
						NamesOfBlocks.MENU_OFFSCREEN_CONTENT
				) ?? offscreenMenuClientId;
		}

		setShowOffscreenMenu( nextValue );
		selectBlock( selectionId );
	};

	let OffscreenSettings = OffscreenSettingsFree;

	return (
		<PanelWrapper
			as={ KubioPanelBody }
			withPanel={ withPanel }
			title={ __( 'Offscreen Options', 'kubio' ) }
			initialOpen={ isOffScreenVisible }
		>
			<BaseControl>
				<DataHelperContextFromClientId clientId={ menuClientId }>
					<BaseControl>
						<SelectControlWithPath
							label={
								// translators: select followed by a list of devices: on which screen sizes the off-screen ( hamburger ) menu is enabled
								__( 'Enable on', 'kubio' )
							}
							type={ WithDataPathTypes.ATTRIBUTE }
							path={ 'showOffscreenMenuOn' }
							options={ SHOW_OFFSCREEN_MENU_ON_OPTIONS }
						/>
					</BaseControl>
				</DataHelperContextFromClientId>
				<OffscreenSettings
					dropDownMenuDataHelper={ dropDownMenuDataHelper }
					toggleOffscreen={ toggleOffscreen }
					isOffScreenVisible={ isOffScreenVisible }
				/>
			</BaseControl>
		</PanelWrapper>
	);
};

const useComputed = ( dataHelper, ownProps ) => {
	const dropDownMenuDataHelper = dataHelper.withClientId(
		ownProps.menuClientId
	);

	const offscreenDataHelper = dataHelper.withClientId( ownProps.clientId );

	const menuContext = {
		dataHelper: dropDownMenuDataHelper,
	};

	const offscreenPanelContext = {
		dataHelper: offscreenDataHelper,
	};

	return {
		menuContext,
		offscreenPanelContext,
		offscreenDataHelper,
		dropDownMenuDataHelper,
	};
};


const urlArgs = {
	source: 'menu',
	content: 'offscreen',
};

function OffscreenSettingsFree( { toggleOffscreen, isOffScreenVisible } ) {
	return (
		<>
			<Button
				onClick={ toggleOffscreen }
				isPrimary
				className={ 'kubio-button-100 mobile-menu-button' }
			>
				{ isOffScreenVisible
					? __( 'Hide mobile menu', 'kubio' )
					: __( 'Show mobile menu', 'kubio' ) }
			</Button>
			<AvailableInPro displayModal={ false } urlArgs={ urlArgs } />
		</>
	);
}

const OffScreenOptions = compose( [
	WithNoAncestorContext,
	withComputedData( useComputed ),
] )( OffScreenOptions_ );

export { OffScreenOptions };
