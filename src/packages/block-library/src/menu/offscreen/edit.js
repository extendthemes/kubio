import { CanvasIcon } from '@kubio/controls';
import {
	getActiveMediaFromRegistry,
	useDeepMemo,
	withColibriData,
	withStyledElements,
	useDataHelperDefaultOptionsContext,
	DataHelperDefaultOptionsContext,
} from '@kubio/core';
import { compose } from '@wordpress/compose';
import { useDispatch, useSelect } from '@wordpress/data';
import { find, get } from 'lodash';
import NamesOfBlocks from '../../blocks-list';
import { useKubioInnerBlockProps } from '../../common/hooks/use-kubio-inner-block-props';
import { useOffscreenContext } from '../dropdown-menu/offscreen-menu-context';
import { isMobileMenuVisibleOnMedia } from '../is-mobile-menu-visible';
import { ElementsEnum } from './elements';
import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { OffScreenFill } from './slot';
import { Toolbar } from './toolbar';

const Component = ( props ) => {
	const {
		StyledElements,

		dataHelper,
	} = props;
	const { activeMedia, dropdownMenuOffcanvasSetting, dropdownMenuClientId } =
		useDataFromUseSelect( props );
	const icon = dataHelper.getAttribute( 'icon' );

	const {
		displayOffScreen,
		toggleDisplayOffscreen: setDisplayOffscreenMenu,
	} = useOffscreenContext();

	const { selectBlock } = useDispatch( 'core/block-editor' );

	// closed from the overlay: the selection leaves the panel ( its blocks unmount ), to the menu button when it shows,
	// else to the menu
	const toggleDisplayOffscreen = ( nextValue ) => {
		if ( dropdownMenuClientId ) {
			if (
				! isMobileMenuVisibleOnMedia(
					dropdownMenuOffcanvasSetting,
					activeMedia
				)
			) {
				selectBlock( dropdownMenuClientId );
			} else if ( ! nextValue ) {
				selectBlock( props.clientId );
			}
		}
		setDisplayOffscreenMenu( nextValue );
	};

	const innerBlocksProps = useKubioInnerBlockProps(
		{},
		{
			templateLock: false,
		}
	);

	const style = {
		display: displayOffScreen ? undefined : 'none',
	};

	const overwrite = {
		defaultOptions: { ancestor: '' },
	};
	const defaultsValueOptionsContext =
		useDataHelperDefaultOptionsContext( overwrite );

	return (
		<StyledElements.Container>
			<StyledElements.Align>
				<StyledElements.IconWrapper>
					<StyledElements.Icon tag={ CanvasIcon } name={ icon } />
				</StyledElements.IconWrapper>
			</StyledElements.Align>
			<OffScreenFill>
				{ displayOffScreen && (
					<>
						<StyledElements.OffscreenOverlay
							onClick={ () => toggleDisplayOffscreen( false ) }
							className={
								displayOffScreen ? 'h-offcanvas-opened' : ''
							}
						/>
						<DataHelperDefaultOptionsContext.Provider
							value={ defaultsValueOptionsContext }
						>
							<StyledElements.Offscreen
								{ ...innerBlocksProps }
								style={ style }
							/>
						</DataHelperDefaultOptionsContext.Provider>
					</>
				) }
			</OffScreenFill>
		</StyledElements.Container>
	);
};

const stylesMapper = () => {
	return {
		[ ElementsEnum.OFFSCREEN_OVERLAY ]: {
			className: [ 'kubio-offscreen-overlay' ].join( ' ' ),
		},
		[ ElementsEnum.ICON_WRAPPER ]: {
			className: [ 'kubio-offscreen-icon-wrapper' ],
		},
	};
};

const OffscreenEdit_ = ( props ) => {
	return (
		<>
			<Content { ...props } />
			<Style { ...props } />
			<Toolbar />
			<Component { ...props } />
		</>
	);
};

const useDataFromUseSelect = ( ownProps ) => {
	const data = useSelect(
		( select ) => {
			const { getBlockParents, getBlocksByClientId } =
				select( 'core/block-editor' );
			const { clientId } = ownProps;

			const parents = getBlockParents( clientId );
			const dropdownMenu = find( getBlocksByClientId( parents ), {
				name: NamesOfBlocks.DROPDOWN_MENU,
			} );

			const media = getActiveMediaFromRegistry( select );
			return {
				dropdownMenuOffcanvasSetting: get(
					dropdownMenu,
					'attributes.showOffscreenMenuOn',
					'has-offcanvas-mobile'
				),
				dropdownMenuClientId: dropdownMenu?.clientId,
				activeMedia: media,
			};
		},
		[ ownProps ]
	);

	const memoizedData = useDeepMemo( () => data, [ data ] );

	return memoizedData;
};
const OffscreenEdit = compose(
	withColibriData(),
	withStyledElements( stylesMapper )
)( OffscreenEdit_ );

export default OffscreenEdit;
