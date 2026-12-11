import {
	useActiveMedia,
	useIsBlockPreview,
	useKubioDataHelper,
} from '@kubio/core';
import { UIUtils } from '@kubio/controls';
import { cloneBlock } from '@wordpress/blocks';
import {
	Button,
	Dropdown,
	MenuGroup,
	MenuItem,
	withFilters,
} from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { createPortal, useEffect, useState } from '@wordpress/element';
import { applyFilters } from '@wordpress/hooks';
import { __, sprintf } from '@wordpress/i18n';
import {
	chevronRight,
	cog,
	grid,
	Icon,
	plusCircle,
	replace as replaceIcon,
	trash,
} from '@wordpress/icons';
import classnames from 'classnames';
import { last } from 'lodash';
import NamesOfBlocks from '../../../blocks-list';
import { NamesOfBlocks as NavigationNamesOfBlocks } from '../../../navigation/blocks';
import { useSwapSection } from '../../toolbar';
import { addMarkedItem, sectionListOf } from '../../../common/list-items';

const { SECTION, HERO, CONTENT, ROW } = NamesOfBlocks;
const { NAVIGATION } = NavigationNamesOfBlocks;

// the hero and the navigation keep their place in the page: no delete ( like the release's menus )
const BLOCKS_WITHOUT_DELETE = [ HERO, NAVIGATION ];

/**
 * The section's list: its first row with equal width columns ( the release's "grid layout" ), e.g. the features cards.
 * Read through the data helper: the equal width can be the block.json default, not a saved attribute.
 *
 * @param {Object} dataHelper The section's data helper.
 * @return {string|undefined} The row's client id.
 */
const getListRowClientId = ( dataHelper ) =>
	dataHelper
		.withChildren()
		.find(
			( child ) =>
				child.blockName === ROW && child.getProp( 'layout.equalWidth' )
		)?.clientId;

/**
 * The section's list for the cog: a section whose lists are marked ( kubio.props.meta, common/list-items ) uses its own
 * marked list, when it has one alone at its depth; marked with none such ( lists side by side, a tabs section ) it has
 * no list actions, so nothing copies a layout column. An unmarked section keeps its first equal width row.
 *
 * @param {Function} select     The data select.
 * @param {Object}   dataHelper The section's data helper.
 * @return {{show: boolean, marked: boolean, rowClientId: (string|null)}} rowClientId: the row whose items per row are set
 */
const getSectionList = ( select, dataHelper ) => {
	const editor = select( 'core/block-editor' );
	const { marked, list } = sectionListOf( dataHelper.clientId, editor );
	if ( marked ) {
		const listId = list?.listId || null;
		return {
			show: !! listId,
			marked: true,
			// items per row: only a row's
			rowClientId:
				listId && editor.getBlockName( listId ) === ROW ? listId : null,
		};
	}
	const rowClientId = getListRowClientId( dataHelper ) || null;
	return { show: !! rowClientId, marked: false, rowClientId };
};

const ListItemsMenu = ( { sectionId, rowClientId, marked } ) => {
	const { dataHelper: rowDataHelper } = useKubioDataHelper( {
		clientId: rowClientId,
	} );
	const activeMedia = useActiveMedia();
	const { insertBlock } = useDispatch( 'core/block-editor' );
	const lastItem = useSelect(
		( select ) => {
			if ( marked || ! rowClientId ) {
				return null;
			}
			const { getBlockOrder, getBlock } = select( 'core/block-editor' );
			return getBlock( last( getBlockOrder( rowClientId ) ) );
		},
		[ marked, rowClientId ]
	);

	// a marked list: the item a period back ( a zig-zag goes on alternating, a hidden item passed over ); else a copy of
	// the row's last item, at the end ( the row toolbar's "Add list item" ). The menu stays open to add more. Not
	// selected: the selection would move the toolbar over the menu
	const addItem = () => {
		if ( marked ) {
			const { list } = sectionListOf( sectionId );
			if ( list ) {
				addMarkedItem( list, undefined, false );
			}
			return;
		}
		if ( lastItem ) {
			insertBlock(
				cloneBlock( lastItem ),
				undefined,
				rowClientId,
				false
			);
		}
	};

	const showItemsPerRow = !! rowClientId && !! rowDataHelper;
	const itemsPerRow = showItemsPerRow
		? rowDataHelper.getProp( 'layout.itemsPerRow', 1, {
				media: 'current',
		  } )
		: null;
	const itemsPerRowLabel =
		// the device the value is for, when it's not the desktop
		activeMedia === 'desktop'
			? __( 'Items per row', 'kubio' )
			: sprintf(
					// translators: %s: the device, e.g. "tablet", "mobile"
					__( 'Items per row ( %s )', 'kubio' ),
					activeMedia
			  );

	return (
		<MenuGroup>
			<MenuItem
				className="kubio-section-cog__item"
				icon={ plusCircle }
				iconPosition="left"
				onClick={ addItem }
				disabled={ ! marked && ! lastItem }
			>
				{ __( 'Add list item', 'kubio' ) }
			</MenuItem>
			{ /* a sub menu, opens to the side: the counts on one row */ }
			{ showItemsPerRow && (
				<Dropdown
					className="kubio-section-cog__submenu"
					popoverProps={ {
						placement: 'left-start',
						className:
							'kubio-section-cog__popover kubio-section-cog__counts-popover',
					} }
					renderToggle={ ( { isOpen, onToggle } ) => (
						<MenuItem
							className={ classnames( 'kubio-section-cog__item', {
								'is-open': isOpen,
							} ) }
							icon={ grid }
							iconPosition="left"
							suffix={
								<span className="kubio-section-cog__suffix">
									{ itemsPerRow }
									<Icon icon={ chevronRight } size={ 20 } />
								</span>
							}
							onClick={ onToggle }
							aria-expanded={ isOpen }
							aria-haspopup="true"
						>
							{ itemsPerRowLabel }
						</MenuItem>
					) }
					renderContent={ () => (
						<div
							className="kubio-section-cog__counts"
							role="group"
							aria-label={ itemsPerRowLabel }
						>
							{ UIUtils.itemsPerRowOptions.map( ( option ) => (
								<Button
									key={ option.value }
									className={ classnames(
										'kubio-section-cog__count',
										{
											'is-selected':
												option.value === itemsPerRow,
										}
									) }
									aria-pressed={
										option.value === itemsPerRow
									}
									onClick={ () =>
										rowDataHelper.setProp(
											'layout.itemsPerRow',
											option.value,
											{ media: 'current' }
										)
									}
								>
									{ option.label }
								</Button>
							) ) }
						</div>
					) }
				/>
			) }
		</MenuGroup>
	);
};

/**
 * A cog menu item that opens a submenu to the side ( like Items per row ), e.g. Add section before: its content comes
 * from the package that adds it.
 *
 * @param {Object}   props
 * @param {Object}   props.menu        { label, icon, renderContent( { onClose } ) }.
 * @param {Function} props.onCloseMenu Closes the cog's menu.
 */
const InsertSubmenu = ( { menu, onCloseMenu } ) => (
	<Dropdown
		className="kubio-section-cog__submenu"
		popoverProps={ {
			placement: 'left-start',
			className: 'kubio-section-cog__popover',
		} }
		renderToggle={ ( { isOpen, onToggle } ) => (
			<MenuItem
				className={ classnames( 'kubio-section-cog__item', {
					'is-open': isOpen,
				} ) }
				icon={ menu.icon }
				iconPosition="left"
				suffix={
					<span className="kubio-section-cog__suffix">
						<Icon icon={ chevronRight } size={ 20 } />
					</span>
				}
				onClick={ onToggle }
				aria-expanded={ isOpen }
				aria-haspopup="true"
			>
				{ menu.label }
			</MenuItem>
		) }
		renderContent={ ( { onClose } ) =>
			menu.renderContent( {
				onClose: () => {
					onClose();
					onCloseMenu();
				},
			} )
		}
	/>
);

/**
 * The section's cog: the release's cog in the section's top right corner ( Horea's review, 2026-11-16 ), in the canvas,
 * shown while the section is hovered or selected, with the look of the toolbar's parent selector ( soft dark ). Its
 * menu: Replace / Regenerate / Add list item + Items per row / Delete. Other packages add items through
 * `extraMenuItems` ( the editor's AI adds Regenerate, `kubio.components.section-cog` ).
 *
 * @param {Object}   props
 * @param {Object}   props.dataHelper     The section's data helper.
 * @param {Array}    props.extraMenuItems Items after Replace: { name, label, icon, onClick } ( no description: user, 2026-11-20 ).
 * @param {Array}    props.insertMenus    Submenus after them ( the editor's Add section before / after ): { name, label,
 *                                        icon, renderContent( { onClose } ) }, onClose closes the cog's menu.
 * @param {Function} props.onToggle       Called with the menu's open state.
 */
const SectionCogBase = ( {
	dataHelper,
	extraMenuItems = [],
	insertMenus = [],
	onToggle,
} ) => {
	const { clientId, blockName } = dataHelper;
	const { isSwappable, onSwap } = useSwapSection( dataHelper );
	const sectionList = useSelect(
		( select ) => getSectionList( select, dataHelper ),
		[ dataHelper ]
	);
	const canRemove = useSelect(
		( select ) =>
			! BLOCKS_WITHOUT_DELETE.includes( blockName ) &&
			select( 'core/block-editor' ).canRemoveBlock( clientId ),
		[ clientId, blockName ]
	);
	const { removeBlock } = useDispatch( 'core/block-editor' );

	const hasActions =
		isSwappable ||
		extraMenuItems.length > 0 ||
		insertMenus.length > 0 ||
		sectionList.show ||
		canRemove;

	if ( ! hasActions ) {
		return null;
	}

	return (
		<Dropdown
			className="kubio-section-cog__dropdown"
			onToggle={ onToggle }
			popoverProps={ {
				placement: 'bottom-end',
				className: 'kubio-section-cog__popover',
			} }
			renderToggle={ ( { isOpen, onToggle: toggle } ) => (
				<Button
					className="kubio-section-cog__button"
					icon={ cog }
					label={ __( 'Section options', 'kubio' ) }
					showTooltip
					isPressed={ isOpen }
					onClick={ toggle }
					aria-expanded={ isOpen }
				/>
			) }
			renderContent={ ( { onClose } ) => (
				<>
					{ ( isSwappable || extraMenuItems.length > 0 ) && (
						<MenuGroup>
							{ isSwappable && (
								<MenuItem
									className="kubio-section-cog__item"
									icon={ replaceIcon }
									iconPosition="left"
									onClick={ () => {
										onClose();
										onSwap();
									} }
								>
									{ __( 'Replace section', 'kubio' ) }
								</MenuItem>
							) }
							{ extraMenuItems.map( ( item ) => (
								<MenuItem
									key={ item.name }
									className="kubio-section-cog__item"
									icon={ item.icon }
									iconPosition="left"
									onClick={ () => {
										onClose();
										item.onClick();
									} }
								>
									{ item.label }
								</MenuItem>
							) ) }
						</MenuGroup>
					) }
					{ insertMenus.length > 0 && (
						<MenuGroup>
							{ insertMenus.map( ( menu ) => (
								<InsertSubmenu
									key={ menu.name }
									menu={ menu }
									onCloseMenu={ onClose }
								/>
							) ) }
						</MenuGroup>
					) }
					{ sectionList.show && (
						<ListItemsMenu
							sectionId={ clientId }
							rowClientId={ sectionList.rowClientId }
							marked={ sectionList.marked }
						/>
					) }
					{ canRemove && (
						<MenuGroup>
							<MenuItem
								className="kubio-section-cog__item"
								icon={ trash }
								iconPosition="left"
								onClick={ () => {
									onClose();
									removeBlock( clientId, true );
								} }
							>
								{ __( 'Delete section', 'kubio' ) }
							</MenuItem>
						</MenuGroup>
					) }
				</>
			) }
		/>
	);
};

const SectionCog = withFilters( 'kubio.components.section-cog' )(
	SectionCogBase
);

const stopPropagation = ( event ) => event.stopPropagation();

// the cog stays this long after the mouse leaves the section ( on its way to the menu )
const HIDE_DELAY = 300;

/**
 * The section's cog ( Horea's review, 2026-11-16 ): one button in the section's top right corner while the section is
 * hovered ( the release's cog, without its separate Regenerate button: Regenerate is in the menu ). Kubio purple with the
 * block toolbar's edge, the same on any background ( user, 2026-11-17: no background detection, it missed photos and
 * gradients ). Rendered by the section component inside its
 * outer element and portaled to it: one cog in each section / hero, absolute on its top right corner, so it scrolls
 * with the section ( user, 2026-11-16: "should not be sticky … absolute, with a huge z-index", "one in each section /
 * hero" ). Only its menu is outside the canvas ( a popover ). React events bubble through the portals, so hovering
 * the cog or its menu keeps the section hovered.
 *
 * @param {Object}  props
 * @param {Object}  props.dataHelper The section's data helper.
 * @param {boolean} props.isHovered  The section is hovered.
 */
const SectionCorner = ( { dataHelper, isHovered } ) => {
	const activeMedia = useActiveMedia();
	const isBlockPreview = useIsBlockPreview();
	const [ marker, setMarker ] = useState( null );
	// stays while its menu is open ( the menu can be outside the section )
	const [ isOpen, setIsOpen ] = useState( false );
	const [ isLingering, setIsLingering ] = useState( false );
	const { blockName } = dataHelper;

	useEffect( () => {
		if ( isHovered ) {
			setIsLingering( true );
			return;
		}
		const timeout = setTimeout( () => setIsLingering( false ), HIDE_DELAY );
		return () => clearTimeout( timeout );
	}, [ isHovered ] );

	const isVisible = isHovered || isLingering || isOpen;
	const sectionElement = marker?.parentElement;

	if ( isBlockPreview ) {
		return null;
	}

	// the section that holds the page content ( a template's ): no cog
	if (
		blockName === SECTION &&
		! dataHelper.getParentClientId() &&
		dataHelper.hasDescendantOfType( CONTENT )
	) {
		return null;
	}

	// none on the navigation or its top bar ( navigation/filters.js )
	if (
		! applyFilters(
			'kubio.section-ai-options.showSectionHoverControl',
			true,
			blockName,
			activeMedia
		)
	) {
		return null;
	}

	return (
		<>
			{ /* only marks the section's element */ }
			<span
				ref={ setMarker }
				className="kubio-section-cog__marker"
				hidden
			/>
			{ sectionElement &&
				createPortal(
					// only stops the events on their way to the section ( the button inside is the control )
					// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
					<div
						className={ classnames( 'kubio-section-cog', {
							'is-visible': isVisible,
							// below a navigation that overlaps the hero ( editor.scss )
							'is-hero': blockName === HERO,
						} ) }
						// React events bubble through the portal to the section: a click on the cog doesn't select it
						onMouseDown={ stopPropagation }
						onPointerDown={ stopPropagation }
						onClick={ stopPropagation }
						onFocus={ stopPropagation }
					>
						<SectionCog
							dataHelper={ dataHelper }
							onToggle={ setIsOpen }
						/>
					</div>,
					sectionElement
				) }
		</>
	);
};

export { SectionCog, SectionCorner };
