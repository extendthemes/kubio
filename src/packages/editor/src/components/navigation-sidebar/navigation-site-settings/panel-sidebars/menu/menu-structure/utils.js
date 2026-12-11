import { omit } from 'lodash';

const itemsToTree = ( items = [], parent = 0 ) => {
	return items
		.filter( ( item ) => item.parent === parent )
		.map( ( item ) => ( {
			...item,
			children: item.id ? itemsToTree( items, item.id ) : [],
		} ) );
};

const treeToItems = ( tree, parent = 0 ) => {
	return tree
		.map( ( item, index ) => [
			{
				...omit( item, [ 'children', 'block' ] ),
				order: index + 1,
				parent,
			},
			...treeToItems( item.children || [], item.id ),
		] )
		.reduce( ( acc, item ) => acc.concat( item ), [] );
};

/**
 * The items without one: its children move up to its parent, the items at its level are numbered again.
 *
 * @param {Array<Object>} items
 * @param {Object}        removedItem
 * @return {Array<Object>} The next items.
 */
const removeItem = ( items, removedItem ) => {
	let order = 0;
	return items
		.filter( ( item ) => item.id !== removedItem.id )
		.map( ( item ) =>
			item.parent === removedItem.id
				? { ...item, parent: removedItem.parent }
				: item
		)
		.map( ( item ) => {
			if ( item.parent !== removedItem.parent ) {
				return item;
			}
			order++;
			return { ...item, order };
		} );
};

export { treeToItems, itemsToTree, removeItem };
