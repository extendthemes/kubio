/**
 * WordPress dependencies
 */
import { useDispatch, useRegistry, useSelect } from '@wordpress/data';
import { useEffect, useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { ESCAPE } from '@wordpress/keycodes';
import classnames from 'classnames';

/**
 * Internal dependencies
 */
import { STORE_NAME } from '../../../store/constants';
import {
	NestedSidebar,
	NestedSidebarGroup,
	NestedSidebarLink,
	NestedSidebarRoot,
} from '../../nested-sidebar';
import { MENU_ROOT, MENU_TEMPLATES, MENU_TEMPLATE_PARTS } from './constants';
import { getContentItems } from './content-items';
import { ContentArea } from './menus/content-area';
import TemplatePartsScreens from './menus/template-parts';
import TemplatesScreens from './menus/templates';

// the nested sidebars of the Site panel ( the screens are the menus names: MENU_PAGES, MENU_TEMPLATES… ); the namespace
// is the panel name: opening a nested sidebar also shows its panel ( the pages panel )
const SITE_PANEL_NAMESPACE = 'pages';

/**
 * The Site panel ( Pages in the navigation sidebar ): nested sidebars like Site settings. The Site screen links the
 * content lists ( pages, posts, categories… ), the templates and the template parts, each a screen of its own.
 *
 * @param {Object}  props
 * @param {boolean} props.isOpen The panel is shown
 */
const NavigationPanel = ( { isOpen } ) => {
	const { openedMenu } = useSelect(
		( select ) => ( {
			openedMenu: select( STORE_NAME ).getNavigationMenu(),
		} ),
		[]
	);

	const { setIsNavigationPanelOpened, openNestedSidebar } =
		useDispatch( STORE_NAME );

	// the panel opens on the Site screen, or on the screen asked for ( e.g. the pages from the header ). Only while it
	// is the shown panel: it stays mounted ( a fill ) a moment after another one is picked, and the menu reset of the
	// closing opened it again ( the page name toggling back to the structure )
	const registry = useRegistry();
	useEffect( () => {
		const activeButton = registry
			.select( STORE_NAME )
			.getKubioNavigationActiveButton();
		if ( activeButton !== SITE_PANEL_NAMESPACE ) {
			return;
		}
		openNestedSidebar( SITE_PANEL_NAMESPACE, openedMenu || MENU_ROOT );
	}, [ openedMenu, openNestedSidebar, registry ] );

	// Ensures focus is moved to the panel area when it is activated
	// from a separate component (such as document actions in the header).
	const panelRef = useRef();
	useEffect( () => {
		if ( isOpen ) {
			panelRef.current.focus();
		}
	}, [ isOpen ] );

	const closeOnEscape = ( event ) => {
		if ( event.keyCode === ESCAPE ) {
			event.stopPropagation();
			setIsNavigationPanelOpened( false );
		}
	};

	return (
		// eslint-disable-next-line jsx-a11y/no-static-element-interactions
		<div
			className={ classnames( `edit-site-navigation-panel`, {
				'is-open': isOpen,
			} ) }
			ref={ panelRef }
			tabIndex="-1"
			onKeyDown={ closeOnEscape }
		>
			<div className="edit-site-navigation-panel__inner">
				<div className="edit-site-navigation-panel__scroll-container">
					<NestedSidebarRoot
						namespace={ SITE_PANEL_NAMESPACE }
						main={ MENU_ROOT }
					>
						<NestedSidebar
							name={ MENU_ROOT }
							title={ __( 'Site structure', 'kubio' ) }
						>
							<NestedSidebarGroup
								title={ __( 'Site Content', 'kubio' ) }
							>
								{ getContentItems().map(
									( { kind, entity, title } ) => (
										<NestedSidebarLink
											key={ `${ kind }-${ entity }` }
											name={ `kubio-content-area-${ kind }-${ entity }` }
											label={ title }
										/>
									)
								) }
							</NestedSidebarGroup>
							<NestedSidebarGroup
								title={ __( 'Advanced', 'kubio' ) }
							>
								<NestedSidebarLink
									name={ MENU_TEMPLATES }
									label={ __( 'Templates', 'kubio' ) }
								/>
								<NestedSidebarLink
									name={ MENU_TEMPLATE_PARTS }
									label={ __( 'Template Parts', 'kubio' ) }
								/>
							</NestedSidebarGroup>
						</NestedSidebar>

						{ getContentItems().map( ( itemData ) => (
							<ContentArea
								{ ...itemData }
								key={ `${ itemData.kind }-${ itemData.entity }` }
							/>
						) ) }

						<TemplatesScreens />
						<TemplatePartsScreens />
					</NestedSidebarRoot>
				</div>
			</div>
		</div>
	);
};

export default NavigationPanel;
