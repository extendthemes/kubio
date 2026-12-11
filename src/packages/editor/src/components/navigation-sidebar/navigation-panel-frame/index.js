import { usePageTitle } from '@kubio/core';
import { useGetGlobalSessionProp } from '@kubio/editor-data';
import { fromHtmlEntities } from '@kubio/utils';
import { Button, Icon } from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import {
	chevronDown,
	chevronUp,
	footer,
	header,
	layout,
	page,
	post,
	sidebar,
	symbolFilled,
} from '@wordpress/icons';
import { STORE_KEY } from '../../../store/constants';
import { useKubioNavButtonsToggle } from '../hooks/use-kubio-nav-buttons-toggle';
import { NavigationDevices } from '../navigation-current-device';
import {
	MENU_ROOT,
	MENU_TEMPLATE_PARTS,
	MENU_TEMPLATES,
} from '../navigation-panel/constants';
import { getContentItems } from '../navigation-panel/content-items';
import { NavigationPreviewButton } from '../navigation-preview';
import { NavigationSaveButton } from '../navigation-save';
import { NavigationUndoRedo } from '../navigation-undo-redo';

const TEMPLATE_PART_ICONS = { header, footer, sidebar };

/**
 * The icon of what is edited: a page, a post ( or another post type ), a template, a template part ( by its area )
 *
 * @return {Object} The icon
 */
const useEditedEntityIcon = () =>
	useSelect( ( select ) => {
		const {
			getCurrentPostType,
			getCurrentPostId,
			getEditedPostType,
			getEditedPostId,
		} = select( STORE_KEY );
		const editedPostType = getEditedPostType();

		if ( editedPostType === 'wp_template_part' ) {
			const area = select( 'core' ).getEditedEntityRecord(
				'postType',
				'wp_template_part',
				getEditedPostId()
			)?.area;
			return TEMPLATE_PART_ICONS[ area ] || symbolFilled;
		}

		// a page or a post edited in its template
		const postType = getCurrentPostType();
		if ( postType && getCurrentPostId() ) {
			return postType === 'page' ? page : post;
		}

		return editedPostType === 'wp_template' ? layout : page;
	}, [] );

/**
 * The Pages panel screen with the list of what is edited: the pages, the posts ( or the other content type ), the
 * templates, the template parts. Null for the main screen ( a content type without a list there, e.g. a product ).
 *
 * @return {string|null} The nested sidebar name in the Pages panel
 */
const useEditedEntityListScreen = () =>
	useSelect( ( select ) => {
		const { getCurrentPostType, getCurrentPostId, getEditedPostType } =
			select( STORE_KEY );
		const editedPostType = getEditedPostType();

		if ( editedPostType === 'wp_template_part' ) {
			return MENU_TEMPLATE_PARTS;
		}

		// a page or a post edited in its template: its list
		const postType = getCurrentPostType();
		if ( postType && getCurrentPostId() ) {
			const hasList = getContentItems().some(
				( item ) => item.kind === 'postType' && item.entity === postType
			);
			return hasList ? `kubio-content-area-postType-${ postType }` : null;
		}

		return editedPostType === 'wp_template' ? MENU_TEMPLATES : null;
	}, [] );

/**
 * The panels column: the page being edited, preview and save pinned on top, the panel in the middle and undo /
 * redo on the left, the devices on the right, pinned at the bottom, so nothing floats over the canvas.
 *
 * @param {Object}                    props
 * @param {import('react').ReactNode} props.children The panel ( navigation panel slot )
 */
export const NavigationPanelFrame = ( { children } ) => {
	const pageTitle = usePageTitle();
	const entityIcon = useEditedEntityIcon();
	const isReady = useGetGlobalSessionProp( 'ready', false );

	// the page name toggles between the page structure and the list of what is edited in the Pages panel ( the pages
	// for a page, the posts for a post, the templates for a template… ), to switch to another one or create one
	const { setIsNavigationPanelOpened, openNavigationPanelToMenu } =
		useDispatch( STORE_KEY );
	const { isActive: isPagesOpen, toggleButton: togglePages } =
		useKubioNavButtonsToggle( 'pages' );
	const { openPanel: openPageStructure } =
		useKubioNavButtonsToggle( 'structure' );
	const listScreen = useEditedEntityListScreen();
	const onPageClick = () => {
		if ( isPagesOpen ) {
			// the structure first: the Pages panel goes away before its menu is reset ( the reset while it was shown
			// opened it again )
			openPageStructure();
			setIsNavigationPanelOpened( false );
			return;
		}
		togglePages( true );
		// the Pages panel opens on the menu of the store ( its main screen when there is no list )
		openNavigationPanelToMenu( listScreen || MENU_ROOT );
	};

	// the panels show up together with the dark sidebar, when the editor is ready
	if ( ! isReady ) {
		return null;
	}

	return (
		<div className="kubio-panel-frame">
			<div className="kubio-panel-frame__top">
				<Button
					className="kubio-panel-frame__page"
					label={ __( 'Switch or create pages', 'kubio' ) }
					aria-expanded={ isPagesOpen }
					onClick={ onPageClick }
				>
					<Icon icon={ entityIcon } size={ 20 } />
					<span className="kubio-panel-frame__page-name">
						{ fromHtmlEntities(
							pageTitle ?? __( 'Page', 'kubio' )
						) }
					</span>
					<Icon
						className="kubio-panel-frame__page-chevron"
						icon={ isPagesOpen ? chevronUp : chevronDown }
						size={ 20 }
					/>
				</Button>
				<NavigationPreviewButton />
				<NavigationSaveButton />
			</div>
			<div className="kubio-panel-frame__body">{ children }</div>
			<div className="kubio-panel-frame__bottom">
				<NavigationUndoRedo />
				<span className="kubio-panel-frame__spacer" />
				<NavigationDevices />
			</div>
		</div>
	);
};
