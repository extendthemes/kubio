import { hasKubioSupport } from '@kubio/utils';
import { BlockList } from '@wordpress/block-editor';
import { createHigherOrderComponent } from '@wordpress/compose';
import {
	createContext,
	useContext,
	useLayoutEffect,
	useRef,
	useState,
} from '@wordpress/element';

/**
 * The block list root element ( `.is-root-container` ) the blocks are rendered in: their document, their elements
 * found inside their own list ( the query loop previews repeat the block ids ), the block a preview is in.
 *
 * The Kubio block editor ( the fork ) provides it from its block list. Core does not ( removed upstream ), so in the
 * default editor the top level Kubio blocks find it and give it to the blocks inside them.
 */
const rootElementContext = createContext( null );

const elementContext =
	BlockList?.__unstableElementContext || rootElementContext;

const hasGutenbergElementContext = !! BlockList?.__unstableElementContext;

const useRootElementContext = () => {
	return useContext( elementContext );
};

/**
 * The root from the Kubio block around this one; a top level block finds it: a placeholder first, the root found
 * from it before the browser paints, then the block rendered once, with the root. The same two slots on every
 * render ( the placeholder, the block ), so the block is never mounted again when the root comes or changes.
 *
 * @param {Object} props
 * @param {Object} props.BlockListBlock the block list block to render
 */
const KubioRootElementProvider = ( { BlockListBlock, ...props } ) => {
	const parentRootElement = useContext( rootElementContext );
	// undefined: not looked for yet, null: not found
	const [ foundRootElement, setFoundRootElement ] = useState();
	const placeholderRef = useRef();

	const rootElement = parentRootElement || foundRootElement;
	const isLooking = rootElement === undefined;

	useLayoutEffect( () => {
		if ( ! isLooking ) {
			return;
		}

		setFoundRootElement(
			placeholderRef.current?.closest( '.is-root-container' ) || null
		);
	}, [ isLooking ] );

	return (
		<>
			{ isLooking && <style ref={ placeholderRef }></style> }
			{ ! isLooking && (
				<rootElementContext.Provider value={ rootElement }>
					<BlockListBlock { ...props } />
				</rootElementContext.Provider>
			) }
		</>
	);
};

const withRootElement = createHigherOrderComponent( ( BlockListBlock ) => {
	return ( props ) => {
		if ( hasGutenbergElementContext || ! hasKubioSupport( props.name ) ) {
			return <BlockListBlock { ...props } />;
		}

		return (
			<KubioRootElementProvider
				BlockListBlock={ BlockListBlock }
				{ ...props }
			/>
		);
	};
}, 'withRootElement' );

export { useRootElementContext, withRootElement };
