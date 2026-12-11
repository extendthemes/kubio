/**
 * Lists of a section's items, as a page made elsewhere marks them (the Universall export) in `kubio.props.meta` — where
 * Kubio keeps a row's `isHeader`: `isList` on the block whose children are the items, `isItem` on each item, and
 * `itemPeriod` on a list whose items alternate (a zig-zag's picture on one side, then the other: 2).
 *
 * "Add item" on a marked list, or on anything inside one of its items, adds a copy of the item a period back from the
 * end (the last one where the items don't alternate) after its last item, so a zig-zag goes on alternating and a card
 * grid gets one more card. A block in no marked list keeps Kubio's own behaviour.
 */
import { cloneBlock } from '@wordpress/blocks';
import { dispatch, select } from '@wordpress/data';
import _ from 'lodash';

const editorStore = () => select( 'core/block-editor' );

const metaOf = ( editor, clientId ) =>
	_.get( editor.getBlockAttributes( clientId ), [
		'kubio',
		'props',
		'meta',
	] ) || {};

/**
 * The marked list a block is or stands in (as an item, or inside one): its id, its items in order, its period. Null
 * when the block is in none.
 * @param {string} clientId the block
 * @param {Object} editor   the core/block-editor selectors
 */
const markedListOf = ( clientId, editor = editorStore() ) => {
	if ( ! clientId ) {
		return null;
	}
	// the block, then its parents from the nearest up
	const chain = [
		clientId,
		...[ ...editor.getBlockParents( clientId ) ].reverse(),
	];
	let listId = null;
	for ( const id of chain ) {
		if ( metaOf( editor, id ).isList ) {
			listId = id;
			break;
		}
		if ( metaOf( editor, id ).isItem ) {
			const parent = editor.getBlockRootClientId( id );
			if ( parent && metaOf( editor, parent ).isList ) {
				listId = parent;
				break;
			}
		}
	}
	if ( ! listId ) {
		return null;
	}
	const items = editor
		.getBlockOrder( listId )
		.filter( ( id ) => metaOf( editor, id ).isItem );
	if ( ! items.length ) {
		return null;
	}
	const period = Math.max(
		1,
		parseInt( metaOf( editor, listId ).itemPeriod, 10 ) || 1
	);
	return { listId, items, period };
};

const hiddenOnDesktop = ( editor, clientId ) =>
	!! _.get( editor.getBlockAttributes( clientId ), [
		'kubio',
		'props',
		'isHidden',
	] );

/**
 * A copy of the list's item a period back from its end, added after its last item; the copy is selected ( not by the
 * section cog, whose menu stays open to add more ). An item hidden on a desktop is passed over for the one a period
 * before it (else the nearest shown): a copy of a hidden one came in hidden on every width (the Add item audit,
 * gallery/12: its looks past the third, a strip scrolled sideways).
 * @param {Object}  list       a markedListOf result
 * @param {Object}  editor     the core/block-editor selectors
 * @param {boolean} selectCopy select the copy
 */
const addMarkedItem = ( list, editor = editorStore(), selectCopy = true ) => {
	const { listId, items, period } = list;
	const at = Math.max( 0, items.length - period );
	let source;
	for ( let i = at; i >= 0 && ! source; i -= period ) {
		if ( ! hiddenOnDesktop( editor, items[ i ] ) ) {
			source = items[ i ];
		}
	}
	source =
		source ??
		[ ...items.slice( 0, at + 1 ) ]
			.reverse()
			.find( ( id ) => ! hiddenOnDesktop( editor, id ) ) ??
		items[ at ] ??
		items[ items.length - 1 ];
	const index =
		editor.getBlockOrder( listId ).indexOf( items[ items.length - 1 ] ) + 1;
	dispatch( 'core/block-editor' ).insertBlock(
		cloneBlock( editor.getBlock( source ) ),
		index,
		listId,
		selectCopy
	);
};

/**
 * A section's own list, for its menu's "Add list item": its marked list nearest the section, when it is the only one at
 * that depth (lists side by side at one depth — each tab's projects — are left to their own Add item: the menu can't
 * tell which), and whether the section holds marked lists at all (a section of the export, whose menu then never
 * copies a layout column: the owner, 12 November 2026, a tabs section's "Add list item" copied its whole Tabs block).
 * @param {string} sectionId the section
 * @param {Object} editor    the core/block-editor selectors
 */
const sectionListOf = ( sectionId, editor = editorStore() ) => {
	const found = [];
	const walk = ( id, depth ) =>
		editor.getBlockOrder( id ).forEach( ( child ) => {
			if ( metaOf( editor, child ).isList ) {
				found.push( { id: child, depth } );
				return;
			}
			walk( child, depth + 1 );
		} );
	walk( sectionId, 0 );
	if ( ! found.length ) {
		// a section of the export whose lists were looked for and none found (its `listsMarked`): no list of its own —
		// the menu copied a layout column there (about/00 took a second picture)
		return {
			marked: !! metaOf( editor, sectionId ).listsMarked,
			list: null,
		};
	}
	const top = Math.min( ...found.map( ( f ) => f.depth ) );
	const nearest = found.filter( ( f ) => f.depth === top );
	return {
		marked: true,
		list:
			nearest.length === 1
				? markedListOf( nearest[ 0 ].id, editor )
				: null,
	};
};

/**
 * The list a row stands round: a row of one column that is a marked list or holds one (the Add item audit's wrapper
 * row, 48 sections: its Add item copied that one column, the whole list — process/14 went from 56 blocks to 105). Null
 * otherwise, and the row keeps Kubio's own Add item.
 * @param {string} rowId  the row
 * @param {Object} editor the core/block-editor selectors
 */
const wrappedListOf = ( rowId, editor = editorStore() ) =>
	editor.getBlockOrder( rowId ).length === 1
		? sectionListOf( rowId, editor ).list
		: null;

/**
 * The row's own marking in the editor ( its ⋮ menu: "Use columns as list items" ): the row as the list, each of its
 * columns as an item; off takes both away ( and the row's period ). The rest of `meta` ( a row's isHeader ) is kept. One
 * undo step.
 *
 * @param {string}  rowId  the row
 * @param {boolean} on     mark or unmark
 * @param {Object}  editor the core/block-editor selectors
 */
const setRowAsList = ( rowId, on, editor = editorStore() ) => {
	const withMeta = ( id, change ) => {
		const kubio = editor.getBlockAttributes( id )?.kubio || {};
		const meta = { ...( kubio.props?.meta || {} ) };
		change( meta );
		const props = { ...( kubio.props || {} ) };
		if ( Object.keys( meta ).length ) {
			props.meta = meta;
		} else {
			delete props.meta;
		}
		return { kubio: { ...kubio, props } };
	};
	const columns = editor.getBlockOrder( rowId );
	const attributes = {
		[ rowId ]: withMeta( rowId, ( meta ) => {
			if ( on ) {
				meta.isList = true;
			} else {
				delete meta.isList;
				delete meta.itemPeriod;
			}
		} ),
	};
	columns.forEach( ( id ) => {
		attributes[ id ] = withMeta( id, ( meta ) => {
			if ( on ) {
				meta.isItem = true;
			} else {
				delete meta.isItem;
			}
		} );
	} );
	// ( the boolean form: core's block editor in the default editor takes it too )
	dispatch( 'core/block-editor' ).updateBlockAttributes(
		[ rowId, ...columns ],
		attributes,
		true
	);
};

/**
 * Whether the block is marked as a list itself.
 *
 * @param {string} clientId the block
 * @param {Object} editor   the core/block-editor selectors
 * @return {boolean} marked as a list
 */
const isMarkedList = ( clientId, editor = editorStore() ) =>
	!! clientId && !! metaOf( editor, clientId ).isList;

export {
	setRowAsList,
	isMarkedList,
	markedListOf,
	addMarkedItem,
	sectionListOf,
	wrappedListOf,
};
