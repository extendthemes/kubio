import { useEffect, useState } from '@wordpress/element';

/**
 * The blocks whose selection goes to their parent ( withRedirectSelectionToParent: the parts of a block like the
 * accordion items ), for the breadcrumb, which greys them out.
 *
 * A plain map, not a data store: the blocks write it while they render, a store dispatch per block would wake up
 * every useSelect of the editor. Its readers are told once per frame at most.
 *
 * The value is the reason: SELECTED_WITH_PARENT_ALWAYS ( the only one since Quick design was dropped ).
 */

export const SELECTED_WITH_PARENT_ALWAYS = 'always';

const blocksSelectedWithParent = new Map();
const listeners = new Set();
let notifyFrame = null;

const notify = () => {
	if ( notifyFrame ) {
		return;
	}
	notifyFrame = window.requestAnimationFrame( () => {
		notifyFrame = null;
		listeners.forEach( ( listener ) => listener() );
	} );
};

/**
 * @param {string}       clientId The block
 * @param {string|false} reason   Why it is selected with its parent, false when it can be selected
 */
export const setBlockSelectedWithParent = ( clientId, reason ) => {
	if ( ( blocksSelectedWithParent.get( clientId ) || false ) === reason ) {
		return;
	}
	if ( reason ) {
		blocksSelectedWithParent.set( clientId, reason );
	} else {
		blocksSelectedWithParent.delete( clientId );
	}
	notify();
};

/**
 * @param {string} clientId The block
 * @return {string|false} Why the block is selected with its parent, false when it can be selected
 */
export const getBlockSelectedWithParent = ( clientId ) =>
	blocksSelectedWithParent.get( clientId ) || false;

/**
 * Re-renders the component when the blocks selected with their parent change ( once per frame at most ).
 */
export const useBlocksSelectedWithParentChange = () => {
	const [ , setVersion ] = useState( 0 );
	useEffect( () => {
		const listener = () => setVersion( ( version ) => version + 1 );
		listeners.add( listener );
		return () => {
			listeners.delete( listener );
		};
	}, [] );
};
