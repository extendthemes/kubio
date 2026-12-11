import { createSlotFill } from '@wordpress/components';

/**
 * The regions of a kubio block toolbar, in the order they are shown ( the toolbar rule in the add-block-toolbar
 * skill ): what the block is, how it is placed, what it holds, how it looks. The core controls ( movers, reorder,
 * parent ) are not touched: the regions come after them, like any block toolbar.
 *
 * In the default block controls group:
 * - type: the block's kind, e.g. the heading level
 * - lead: what the toolbar edits ( select parent, a state switcher, the column reorder )
 * - alignLayout: the layout popover first, then align, position, container width, columns
 * - content: the block settings popover, media, icon, link
 * - items: the add item button first, then the items list
 * - text: the typography of a block without rich text ( dynamic text ), where the rich text formats are on the others
 *
 * After the rich text formats ( core `inline` group ), in the `other` group, before the injected extras ( AI, swap ):
 * - styling: background, style, typography popovers, effects last
 */
export const TOOLBAR_REGIONS = [
	'type',
	'lead',
	'alignLayout',
	'content',
	'items',
	'text',
];

// rendered after the rich text formats
export const TOOLBAR_TRAILING_REGIONS = [ 'styling' ];

const ALL_REGIONS = [ ...TOOLBAR_REGIONS, ...TOOLBAR_TRAILING_REGIONS ];

const slotFills = ALL_REGIONS.reduce( ( acc, region ) => {
	acc[ region ] = createSlotFill( `KubioToolbarRegion-${ region }` );
	return acc;
}, {} );

/**
 * Puts its children in a region of the block toolbar. Use one per region in a toolbar, with the most used control
 * first: the fills of a region are shown in the order they mount, so a second one that mounts later ( e.g. after a
 * toggle ) would end up last.
 *
 * @param {Object}                                                         props
 * @param {'type'|'lead'|'alignLayout'|'content'|'items'|'text'|'styling'} props.name     the region
 * @param {import('react').ReactNode}                                      props.children the toolbar controls
 */
export const ToolbarRegion = ( { name, children } ) => {
	const { Fill } = slotFills[ name ] || {};
	if ( ! Fill ) {
		// eslint-disable-next-line no-console
		console.error( `Unknown kubio toolbar region "${ name }"` );
		return null;
	}
	return <Fill>{ children }</Fill>;
};

const renderRegionSlots = ( regions ) =>
	regions.map( ( region ) => {
		const { Slot } = slotFills[ region ];
		return (
			<Slot
				key={ region }
				bubblesVirtually
				className={ `components-toolbar-group kubio-toolbar-region kubio-toolbar-region--${ region }` }
			/>
		);
	} );

/**
 * The regions, rendered by toolbarFactory inside the block controls. Each region is a toolbar group ( the separators );
 * an empty one is hidden by the `.components-toolbar-group:empty` rule ( styles.scss ). The slots bubble virtually ( a
 * portal ), so the fills keep the react context of the block toolbar ( e.g. TabContext, the data helper ).
 */
export const ToolbarRegionSlots = () => renderRegionSlots( TOOLBAR_REGIONS );

// the regions after the rich text formats, rendered by toolbarFactory in the `other` block controls group
export const ToolbarTrailingRegionSlots = () =>
	renderRegionSlots( TOOLBAR_TRAILING_REGIONS );
