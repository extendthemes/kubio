import { BlockInspector } from '@wordpress/block-editor';
import { ContentInspectorControls } from './content-inspector';

import { useState } from '@wordpress/element';
import { useRefEffect } from '@wordpress/compose';
import { __ } from '@wordpress/i18n';
import { ControlNotice } from '@kubio/controls';

// the inspector shows nothing for the block: no rendered element with a height, other than the skip to block button
const isInspectorEmpty = ( node ) => {
	const inspector = node.querySelector( '.block-editor-block-inspector' );
	if ( ! inspector ) {
		return false;
	}

	return ! Array.from( inspector.children ).some(
		( child ) =>
			! child.classList.contains(
				'block-editor-skip-to-selected-block'
			) && child.getBoundingClientRect().height > 0
	);
};

/**
 * The "no settings" notice when the tab has nothing for the block, like the style tab's notice. The fills come from
 * many slots ( kubio's and core's inspector groups ), so the rendered inspector is checked instead of each slot.
 */
const useIsEmptyInspector = () => {
	const [ isEmpty, setIsEmpty ] = useState( false );
	const ref = useRefEffect( ( node ) => {
		const update = () => setIsEmpty( isInspectorEmpty( node ) );
		const { defaultView } = node.ownerDocument;
		const observer = new defaultView.MutationObserver( update );
		observer.observe( node, { childList: true, subtree: true } );
		update();
		return () => observer.disconnect();
	}, [] );

	return [ ref, isEmpty ];
};

const ContentBlockInspector = () => {
	const [ emptyRef, isEmpty ] = useIsEmptyInspector();

	return (
		<div style={ { position: 'relative' } } ref={ emptyRef }>
			{ isEmpty && window.isKubioBlockEditor && (
				<div className="kubio-editing-header">
					<ControlNotice
						content={ __(
							'Current block has no settings in this tab',
							'kubio'
						) }
					/>
				</div>
			) }
			<BlockInspector />
		</div>
	);
};

export { ContentBlockInspector, ContentInspectorControls };
