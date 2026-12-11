import { STORE_KEY } from '@kubio/constants';
import { Button, Flex, FlexBlock, FlexItem, Icon } from '@wordpress/components';
import { dispatch, useDispatch, useSelect } from '@wordpress/data';
import { createContext, useCallback, useContext } from '@wordpress/element';
import { chevronRight } from '@wordpress/icons';
import { noop } from 'lodash';
import { PanelHeader, PanelHeaderAction } from '../panel-header';

const context = createContext( {
	namespace: null,
	opened: null,
	open: noop,
} );

const useNestedSidebarContext = () => useContext( context );

export const ROOT_SIDEBAR = '__root__';

export const NestedSidebarRoot = ( {
	namespace,
	children,
	main = ROOT_SIDEBAR,
} ) => {
	const opened = useSelect(
		( select ) => {
			const { getOpenedNestedSidebar } = select( STORE_KEY );
			return getOpenedNestedSidebar( namespace ) || main;
		},
		[ main, namespace ]
	);

	const { openNestedSidebar } = useDispatch( STORE_KEY );

	const open = useCallback(
		( name ) => {
			openNestedSidebar( namespace, name || main );
		},
		[ main, namespace, openNestedSidebar ]
	);

	return (
		<context.Provider
			value={ {
				namespace,
				opened,
				open,
			} }
		>
			{ children }
		</context.Provider>
	);
};

export const NestedSidebarLink = ( {
	name,
	label,
	customOpener = null,
	showArrow = true,
} ) => {
	const { open } = useNestedSidebarContext();

	return (
		<Button
			onClick={ () => ( customOpener ? customOpener() : open( name ) ) }
			className="kubio-nested-sidebar-label"
		>
			<Flex>
				<FlexBlock>{ label }</FlexBlock>
				{ showArrow && (
					<FlexItem>
						<Icon
							icon={ chevronRight }
							size={ 24 }
							className="kubio-nested-sidebar-label__arrow"
						/>
					</FlexItem>
				) }
			</Flex>
		</Button>
	);
};

/**
 * A titled group of nested sidebar links ( one block with rows in the soft panels, like the Site panel groups ).
 *
 * @param {Object}                    props
 * @param {string}                    props.title    The group title
 * @param {import('react').ReactNode} props.children The links
 */
export const NestedSidebarGroup = ( { title, children } ) => (
	<div className="kubio-nested-sidebar-group">
		{ title && (
			<h3 className="kubio-nested-sidebar-group__title">{ title }</h3>
		) }
		{ children }
	</div>
);

const NestedSidebarHeader = ( { children, parentSidebar, actions } ) => {
	const { open } = useNestedSidebarContext();

	const onBack = useCallback( () => {
		open( parentSidebar );
	}, [ open, parentSidebar ] );

	return (
		<PanelHeader
			title={ children }
			onBack={ parentSidebar ? onBack : null }
			actions={ actions }
		/>
	);
};

/**
 * Header action that opens a nested sidebar ( e.g. the page settings from the page structure title ).
 *
 * @param {Object} props
 * @param {string} props.name  Nested sidebar to open
 * @param {Object} props.icon  Icon
 * @param {string} props.label Tooltip and accessible label
 */
export const NestedSidebarHeaderAction = ( { name, icon, label } ) => {
	const { open } = useNestedSidebarContext();

	return (
		<PanelHeaderAction
			icon={ icon }
			label={ label }
			onClick={ () => open( name ) }
		/>
	);
};

export const NestedSidebar = ( {
	name,
	parent = null,
	children,
	title = null,
	actions = null,
	className = '',
} ) => {
	const { opened = null } = useNestedSidebarContext();

	return (
		<>
			{ name === opened && (
				<div
					className={ [
						'kubio-nested-sidebar-panel',
						'kubio-panel-stack',
						className,
					]
						.filter( Boolean )
						.join( ' ' ) }
				>
					{ ( !! title || !! parent ) && (
						<NestedSidebarHeader
							parentSidebar={ parent }
							actions={ actions }
						>
							{ title }
						</NestedSidebarHeader>
					) }
					{ children }
				</div>
			) }
		</>
	);
};

/**
 * Adds a screen to a panel ( an integration's settings, e.g. WooCommerce ).
 *
 * @param {string}   namespace        The panel: 'site-settings' ( General settings ) or 'general-style' ( Design )
 * @param {Object}   sidebar
 * @param {string}   sidebar.name     The screen name
 * @param {string}   sidebar.title    Its title and link label
 * @param {Function} sidebar.render   Renders the screen
 * @param {string}   [sidebar.parent] The screen it opens from ( the panel root by default )
 * @param {string}   [sidebar.group]  General settings: 'site' puts the link in the Site group ( after Menus ), the
 *                                    Advanced group otherwise; Design lists them in Site design
 */
export const addAdditionalNestedSidebar = ( namespace, sidebar ) => {
	const { addNestedSidebar } = dispatch( STORE_KEY );
	addNestedSidebar( namespace, sidebar );
};
