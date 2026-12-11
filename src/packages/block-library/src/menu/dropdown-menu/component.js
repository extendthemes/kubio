import { gutentagCompose, useUndoTrapDispatch } from '@kubio/core';
import { InnerBlocks } from '@wordpress/block-editor';
import { useDispatch } from '@wordpress/data';
import { useEffect, useRef } from '@wordpress/element';
import { useKubioInnerBlockProps } from '../../common/hooks/use-kubio-inner-block-props';
import { useDetectMenuLocation } from '../components/menu-provider/menu-hooks';
import {
	BACKGROUNDS_EFFECTS,
	HOVER_EFFECT_TYPE_VALUES,
	LINES_EFFECTS,
} from '../config';
import { MenuInspector } from '../inspector';
import { SHOW_OFFSCREEN_MENU_ON_VALUES } from './config';
import { ElementsEnum } from './elements';
import { OffScreenMenuContextProvider } from './offscreen-menu-context';
import { Toolbar } from '../toolbar';

const ComponentEdit = ( props ) => {
	const { clientId: menuClientId, StyledElements, attributes } = props;
	const { showOffscreenMenuOn: currentShowOffscreenOn } = attributes;
	const location = useDetectMenuLocation( menuClientId );
	const applyUndoTrap = useUndoTrapDispatch();

	const { updateBlockAttributes } = useDispatch( 'core/block-editor' );

	useEffect( () => {
		const isFooterMenu = ( location || '' ).indexOf( 'footer-menu' ) === 0;
		if ( ! currentShowOffscreenOn ) {
			if ( isFooterMenu ) {
				const showOffscreenMenuOn = SHOW_OFFSCREEN_MENU_ON_VALUES.NONE;
				applyUndoTrap( () =>
					updateBlockAttributes( menuClientId, {
						showOffscreenMenuOn,
						hideSubmenu: true,
					} )
				);
			} else {
				applyUndoTrap( () =>
					updateBlockAttributes( menuClientId, {
						showOffscreenMenuOn:
							SHOW_OFFSCREEN_MENU_ON_VALUES.MOBILE,
					} )
				);
			}
		}
	}, [
		applyUndoTrap,
		currentShowOffscreenOn,
		location,
		menuClientId,
		updateBlockAttributes,
	] );

	const ref = useRef();

	const innerBlocksProps = useKubioInnerBlockProps(
		{ ref },
		{
			templateLock: false,
		}
	);

	return (
		<OffScreenMenuContextProvider>
			<MenuInspector { ...props } />
			<Toolbar />
			<StyledElements.Outer { ...innerBlocksProps } ref={ ref } />
		</OffScreenMenuContextProvider>
	);
};

const useComputed = ( dataHelper ) => {
	// const
	const effect =
		dataHelper.getProp( 'hoverEffect.type' ) !==
		HOVER_EFFECT_TYPE_VALUES.NONE
			? dataHelper.getProp( 'hoverEffect.type' )
			: false;

	const borderEffect =
		LINES_EFFECTS.indexOf( effect ) !== -1
			? dataHelper.getProp( 'hoverEffect.border.effect' )
			: false;

	const backgroundEffect =
		BACKGROUNDS_EFFECTS.indexOf( effect ) !== -1
			? dataHelper.getProp( 'hoverEffect.background.effect' )
			: false;

	const effectClasses = [ effect, borderEffect, backgroundEffect ].filter(
		Boolean
	);

	return {
		offscreenDisplayClass:
			dataHelper.getAttribute( 'showOffscreenMenuOn' ) ||
			'has-offcanvas-mobile',
		effectClasses,
	};
};

const stylesMapper = ( { computed = {} } = {} ) => {
	const { offscreenDisplayClass, effectClasses } = computed;
	return {
		[ ElementsEnum.OUTER ]: {
			className: () => [ offscreenDisplayClass, ...effectClasses ],
		},
	};
};

const menuCompose = gutentagCompose( useComputed, stylesMapper );

const ComponentSave = () => {
	return <InnerBlocks.Content />;
};

const DropDownMenuEdit = menuCompose( ComponentEdit );

export { DropDownMenuEdit as edit, ComponentSave as save };
