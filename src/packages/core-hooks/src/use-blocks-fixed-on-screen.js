import { useEffect, useState } from '@wordpress/element';

/**
 * The blocks that show a part of them fixed on the screen in the canvas ( the navigation while it shows its sticky
 * state ): the element has the `data-kubio-fixed-on-screen` attribute, its value the block's clientId. The selection
 * does not scroll to them ( their place in the page is not where they show ), and the canvas marks them ( the sticky
 * indicator ).
 *
 * A plain set, not a data store, like the blocks selected with their parent: its readers are told once per frame at most.
 */

export const FIXED_ON_SCREEN_ATTRIBUTE = 'data-kubio-fixed-on-screen';

/**
 * @param {Element} node A block element
 * @return {boolean} The block shows on the screen through a fixed part: it holds one ( the navigation ) or it is in one
 *                   ( a logo in the sticky navigation ); its place in the page is not where it shows
 */
export const isInFixedOnScreen = ( node ) =>
	!! (
		node?.querySelector( `[${ FIXED_ON_SCREEN_ATTRIBUTE }]` ) ||
		node?.closest( `[${ FIXED_ON_SCREEN_ATTRIBUTE }]` )
	);

const blocksFixedOnScreen = new Set();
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
 * @param {string}  clientId The block
 * @param {boolean} isFixed  A part of it is fixed on the screen now
 */
export const setBlockFixedOnScreen = ( clientId, isFixed ) => {
	if ( blocksFixedOnScreen.has( clientId ) === isFixed ) {
		return;
	}
	if ( isFixed ) {
		blocksFixedOnScreen.add( clientId );
	} else {
		blocksFixedOnScreen.delete( clientId );
	}
	notify();
};

/**
 * @return {string[]} The blocks that show a part of them fixed on the screen ( re-renders when they change )
 */
export const useBlocksFixedOnScreen = () => {
	const [ blocks, setBlocks ] = useState( () => [ ...blocksFixedOnScreen ] );
	useEffect( () => {
		const listener = () => setBlocks( [ ...blocksFixedOnScreen ] );
		listeners.add( listener );
		listener();
		return () => {
			listeners.delete( listener );
		};
	}, [] );
	return blocks;
};
