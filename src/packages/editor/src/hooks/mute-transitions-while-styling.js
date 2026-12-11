import { whenStylesLanded } from '@kubio/style-manager';

// the attribute the style manager's own rule turns the transitions off with ( style-manager manager.js ); not a class:
// React rewrites the block wrapper's class when it renders again
const NO_TRANSITIONS_ATTRIBUTE = 'data-kubio-no-transitions';

// the switched block's element may only show up after the commit ( a block of another type )
const FIND_TRIES = 20;

const held = new Set();

const findBlockElement = ( clientId ) => {
	const selector = `[data-block="${ clientId }"]`;
	for ( const frame of document.querySelectorAll( 'iframe' ) ) {
		let element = null;
		try {
			element = frame.contentDocument?.querySelector( selector );
		} catch ( e ) {}
		if ( element ) {
			return element;
		}
	}
	return document.querySelector( selector );
};

/**
 * A switched section's blocks mount before their styles land: their transitions ( buttons, the navigation ) would run
 * from the unstyled look to their own. The section alone gets the transitions off until its styles landed ( its
 * requests come in waves, the block list renders in waves: quiet for 400ms ), then its styles are applied ( a forced
 * style read ) before they are on again, so nothing animates after either. Only that subtree's styles are worked out
 * again, and only on a switch ( not on every sheet update ).
 *
 * @param {string} clientId the block switched ( a section, a navigation, a header / footer )
 */
export const muteTransitionsWhileStyling = ( clientId ) => {
	if ( ! clientId || held.has( clientId ) ) {
		return;
	}
	held.add( clientId );

	let tries = 0;
	const find = () => {
		const element = findBlockElement( clientId );
		if ( ! element ) {
			if ( ++tries > FIND_TRIES ) {
				held.delete( clientId );
				return;
			}
			window.requestAnimationFrame( find );
			return;
		}

		element.setAttribute( NO_TRANSITIONS_ATTRIBUTE, '' );
		whenStylesLanded( element.ownerDocument, () => {
			held.delete( clientId );
			// the block may have been replaced meanwhile: the attribute goes from the one shown now too
			const shown = findBlockElement( clientId );
			[ element, shown ].forEach( ( node ) => {
				if ( node?.isConnected ) {
					// eslint-disable-next-line no-unused-expressions
					node.offsetHeight;
				}
				node?.removeAttribute( NO_TRANSITIONS_ATTRIBUTE );
			} );
		} );
	};

	find();
};
