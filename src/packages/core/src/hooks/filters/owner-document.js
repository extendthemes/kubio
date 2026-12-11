import { useSetGlobalSessionProp } from '@kubio/editor-data';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useLayoutEffect, useMemo } from '@wordpress/element';
import { OwnerDocumentContext } from '../../context';
import { useIsBlockPreview } from '../use-is-block-preview';
import { useRootElementContext } from './root-element';
import { doAction } from '@wordpress/hooks';

// the windows already registered: every block of a document registered its window, with 3 listeners each
const registeredWindows = new WeakSet();

const useRegisterIFrame = ( rootElement ) => {
	useLayoutEffect( () => {
		if ( rootElement ) {
			const win = rootElement.ownerDocument.defaultView;

			if ( ! win || registeredWindows.has( win ) ) {
				return;
			}
			registeredWindows.add( win );

			doAction( 'kubio.blocks-frame-added', win );

			const onRemove = () => {
				doAction( 'kubio.blocks-frame-removed', win );
			};

			win.addEventListener( 'unload', onRemove );
			win.addEventListener( 'pagehide', onRemove );
			win.frameElement?.addEventListener( 'remove', onRemove );
		}
	}, [ rootElement ] );
};

const OwnerDocumentContextProvider = ( { BlockListBlock, ...props } ) => {
	const setStoreOwnerDocument = useSetGlobalSessionProp(
		'blocksOwnerDocument'
	);

	const rootElement = useRootElementContext();
	const ownerDocument = rootElement?.ownerDocument;

	useRegisterIFrame( rootElement );

	const contextValue = useMemo(
		() => ( {
			ownerDocument,
		} ),
		[ ownerDocument ]
	);

	const isBlockPreview = useIsBlockPreview();

	useLayoutEffect( () => {
		// a preview's provider writes isPreviewMode in an effect, after this first layout effect of its blocks: a
		// preview ( the structure panel's section thumbnails ) took the canvas's place, a click in the canvas no longer
		// closed the popups ( 62553 ). Its iframe in a block preview tells it apart from the start
		const isInPreviewFrame =
			!! ownerDocument?.defaultView?.frameElement?.closest(
				'.block-editor-block-preview__container'
			);
		if ( ! ownerDocument || isBlockPreview || isInPreviewFrame ) {
			return;
		}

		setStoreOwnerDocument( ownerDocument );
	}, [ isBlockPreview, ownerDocument, setStoreOwnerDocument ] );

	return (
		<>
			<OwnerDocumentContext.Provider value={ contextValue }>
				<BlockListBlock { ...props } />
			</OwnerDocumentContext.Provider>
		</>
	);
};

const BlockListBlockOwnerDocument = createHigherOrderComponent(
	( BlockListBlock ) => {
		return ( props ) => {
			return (
				<OwnerDocumentContextProvider
					BlockListBlock={ BlockListBlock }
					{ ...props }
				/>
			);
		};
	},
	'BlockListBlockOwnerDocument'
);

export { BlockListBlockOwnerDocument };
