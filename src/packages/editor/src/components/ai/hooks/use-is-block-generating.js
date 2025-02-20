import { getNamesOfBlocks } from '@kubio/block-library';
import {
	reactRender,
	reactUnmount,
	useOwnerDocumentContext,
} from '@kubio/core';
import { KubioAI } from '@kubio/icons';
import { Icon } from '@wordpress/components';
import { select, useSelect } from '@wordpress/data';
import { useCallback, useState } from '@wordpress/element';

const SectionGeneratingOverlay = () => {
	return (
		<>
			<Icon
				className="kubio-ai-logo-animated kubio-ai-logo-colored"
				icon={ KubioAI }
			/>
		</>
	);
};

const toggleGeneratingClass = (
	ownerDoc,
	clientId,
	hasAnimatedOverlay,
	add = false
) => {
	const blockEl = ownerDoc?.querySelector( `[data-block="${ clientId }"]` );

	if ( ! blockEl ) {
		return;
	}

	if ( hasAnimatedOverlay ) {
		if ( add ) {
			const node = ownerDoc.createElement( 'div' );
			node.classList.add( 'kubio-ai-generating-section-overlay' );
			blockEl.append( node );
			reactRender( <SectionGeneratingOverlay />, node );
		} else {
			const node = blockEl.querySelector(
				'.kubio-ai-generating-section-overlay'
			);

			if ( node ) {
				reactUnmount( node );
				node.remove();
			}
		}
		return;
	}

	blockEl.classList[ add ? 'add' : 'remove' ]( 'kubio-ai-is-generating' );
};

const { HEADER, FOOTER, SECTION, COLUMN, IMAGE } = getNamesOfBlocks();

const blocksWithAnimatedOverlays = [ HEADER, FOOTER, SECTION, COLUMN, IMAGE ];

const useIsBlockGenerating = ( clientId ) => {
	const { ownerDocument } = useOwnerDocumentContext();
	const [ isGenerating, setIsGenerating ] = useState( false );

	const hasAnimatedOverlay = useSelect( () => {
		const block = select( 'core/block-editor' ).getBlock( clientId );
		return block
			? blocksWithAnimatedOverlays.includes( block.name )
			: false;
	}, [ clientId ] );

	const setGenerating = useCallback(
		( value ) => {
			setIsGenerating( value );
			toggleGeneratingClass(
				ownerDocument,
				clientId,
				hasAnimatedOverlay,
				value
			);
		},
		[ clientId, hasAnimatedOverlay, ownerDocument ]
	);

	return [ isGenerating, setGenerating ];
};

export { toggleGeneratingClass, useIsBlockGenerating };
