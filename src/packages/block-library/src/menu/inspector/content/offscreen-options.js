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

const OffScreenOptions_ = ( { menuClientId, computed } ) => {
	const { dropDownMenuDataHelper } = computed;

	const {
		displayOffScreen: isOffScreenVisible,
		toggleDisplayOffscreen: setShowOffscreenMenu,
	} = useOffscreenContext();
	const { getBlockOrder, getBlock } = useSelect( ( select ) => {
		const { getBlockOrder, getBlock } = select( 'core/block-editor' );

		return {
			getBlockOrder,
			getBlock,
		};
	}, [] );
	const { selectBlock } = useDispatch( 'core/block-editor' );

	const toggleOffscreen = () => {
		const nextValue = ! isOffScreenVisible;

		let selectionId;
		const dropdownClientId = dropDownMenuDataHelper.clientId;
		if ( ! nextValue ) {
			selectionId = dropdownClientId;
		} else {
			const offscreenMenuClientId = getBlockOrder( dropdownClientId )
				.map( ( clientId ) => getBlock( clientId ) )
				.find(
					( block ) => block.name === NamesOfBlocks.MENU_OFFSCREEN
				)?.clientId;

			selectionId = offscreenMenuClientId;
		}

		selectBlock( selectionId );
		setShowOffscreenMenu( nextValue );
	};

	let OffscreenSettings = OffscreenSettingsFree;

	return (
		<KubioPanelBody
			title={ __( 'Offscreen Options', 'kubio' ) }
			initialOpen={ isOffScreenVisible }
		>
			<BaseControl>
				<DataHelperContextFromClientId clientId={ menuClientId }>
					<BaseControl>
						<SelectControlWithPath
							label={ __( 'Enable on', 'kubio' ) }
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
		</KubioPanelBody>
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

function OffscreenSettingsPro( {
	dropDownMenuDataHelper,
	toggleOffscreen,
	isOffScreenVisible,
} ) {
	const offscreenOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.OFFSCREEN,
	};

	const offscreenOverlayOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.OFFSCREEN_OVERLAY,
	};
	return (
		dropDownMenuDataHelper.getAttribute( 'showOffscreenMenuOn' ) !==
			SHOW_OFFSCREEN_MENU_ON_VALUES.NONE && (
			<>
				<RangeWithUnitWithPath
					path={ 'width' }
					label={ __( 'Offscreen panel width', 'kubio' ) }
					min={ 0 }
					max={ {
						px: 600,
						'%': 100,
					} }
					capMax={ {
						'%': 100,
					} }
					capMin={ 0 }
					step={ 1 }
					units={ [ 'px', '%' ] }
					debounceValue={ 100 }
					{ ...offscreenOptions }
				/>

				<GradientColorPickerWithPath
					label={ __( 'Panel background', 'kubio' ) }
					path={ 'background' }
					{ ...offscreenOptions }
				/>

				<GradientColorPickerWithPath
					alpha={ true }
					label={ __( 'Overlay color', 'kubio' ) }
					path={ 'background' }
					{ ...offscreenOverlayOptions }
				/>

				<Button
					onClick={ toggleOffscreen }
					isPrimary
					className={ 'kubio-button-100 mobile-menu-button' }
				>
					{ isOffScreenVisible
						? __( 'Hide mobile menu', 'kubio' )
						: __( 'Show mobile menu', 'kubio' ) }
				</Button>
			</>
		)
	);
}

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
