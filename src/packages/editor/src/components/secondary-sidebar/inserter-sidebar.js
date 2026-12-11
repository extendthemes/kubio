/**
 * WordPress dependencies
 */
import { STORE_KEY } from '@kubio/constants';
import { useBlocksOwnerDocument } from '@kubio/editor-data';
// eslint-disable-next-line @wordpress/no-unsafe-wp-apis
import { __experimentalLibrary as Library } from '@wordpress/block-editor';
import { useViewportMatch } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import { useRef } from '@wordpress/element';

const InserterSidebar = () => {
	const { insertionPoint } = useSelect(
		( select ) => ( {
			insertionPoint: select( STORE_KEY ).getOpenedInserter(),
		} ),
		[]
	);

	const ownerDocument = useBlocksOwnerDocument();

	const isMobile = useViewportMatch( 'medium', '<' );

	const inserterDialogRef = useRef();

	return (
		<div
			ref={ inserterDialogRef }
			className="edit-site-editor__inserter-panel"
		>
			<div className="edit-site-editor__inserter-panel-content">
				{ insertionPoint && (
					<Library
						shouldFocusBlock={ isMobile }
						rootClientId={ insertionPoint?.rootClientId }
						__experimentalInsertionIndex={
							insertionPoint?.insertionIndex
						}
						ownerDocument={ ownerDocument }
						insertionPoint={ insertionPoint }
						isAppender={ insertionPoint?.isAppender }
					/>
				) }
			</div>
		</div>
	);
};

export { InserterSidebar };
