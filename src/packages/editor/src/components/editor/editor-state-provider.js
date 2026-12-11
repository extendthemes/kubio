import { getNamesOfBlocks } from '@kubio/block-library';
import { useIsBlockPreview, useRootElementContext } from '@kubio/core';
import { useGlobalSessionProp } from '@kubio/editor-data';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useLayoutEffect,
	useMemo,
	useState,
} from '@wordpress/element';
import { addFilter, doAction } from '@wordpress/hooks';
import { debounce, isEmpty, isUndefined } from 'lodash';
import { STORE_KEY } from '../../store/constants';

const KubioEditorStateContext = createContext( {} );

const templatePartsNames = [
	getNamesOfBlocks().HEADER,
	getNamesOfBlocks().FOOTER,
	getNamesOfBlocks().SIDEBAR,
	'core/template-part',
];

const useKubioEditorStateContext = () => useContext( KubioEditorStateContext );

const EMPTY_ARRAY = Object.freeze( [] );

const KubioEditorStateProvider = ( {
	children,
	templateId,
	templateType,
	page,
} ) => {
	const [ entitiesToCheck, setEntitiesToCheck ] = useState( [] );
	const [ blocksLoaded, setBlocksLoaded ] = useState( false );

	const [ isEditorReady, setEditorReady ] = useGlobalSessionProp(
		'ready',
		false
	);

	const { entitiesToAwait, isChangingPage, blockCount } = useSelect(
		( select ) => {
			let toAwait = EMPTY_ARRAY;

			const { getEditedEntityRecord } = select( 'core' );

			const { isChangingPage: isChanging } = select( STORE_KEY );

			const { context: pageContext = {} } = page || {};

			const allEntitiesToCheck = [
				...entitiesToCheck,
				{
					type: templateType,
					id: templateId,
				},
				{
					type: pageContext?.postType,
					id: pageContext?.id,
				},
			].filter( ( entity ) => {
				if ( ! entity || ! entity.type || ! entity.id ) {
					return false;
				}
				return true;
			} );

			toAwait = allEntitiesToCheck.filter( ( entity ) => {
				const { type, id } = entity;

				return isUndefined(
					getEditedEntityRecord( 'postType', type, id )?.content
				);
			} );

			return {
				isChangingPage: isChanging(),
				entitiesToAwait: toAwait.length ? toAwait : EMPTY_ARRAY,
				blockCount: select( 'core/block-editor' ).getBlockCount(),
			};
		},
		[ entitiesToCheck, templateType, templateId, page ]
	);

	const setReady = useCallback(
		( ready ) => {
			window.requestIdleCallback( () => {
				setEditorReady( ready );
				if ( ready ) {
					doAction( 'kubio.editorIsReady' );
				}
			} );
		},
		[ setEditorReady ]
	);

	useEffect( () => {
		if ( blockCount === 0 && ( page || ( templateId && templateType ) ) ) {
			const timer = setTimeout( () => {
				setReady( true );
			}, 1000 );
			return () => clearTimeout( timer );
		}
	}, [ blockCount, page, setReady, templateId, templateType ] );

	useEffect( () => {
		if ( isChangingPage || isEditorReady ) {
			return;
		}

		if ( isEmpty( entitiesToAwait ) && blocksLoaded ) {
			setReady( true );
		}
	}, [
		blocksLoaded,
		entitiesToAwait,
		isChangingPage,
		isEditorReady,
		setReady,
	] );

	const contextValue = useMemo( () => {
		return {
			addEntityToCheck: ( entity ) => {
				setEntitiesToCheck( ( prev ) => {
					const next = [ ...prev, entity ];

					return next;
				} );
			},
			// the blocks are loaded when none mounted for a moment ( each mount restarts the wait, the loader stays up
			// until then: a long wait here is a long loader )
			blockLoaded: debounce( () => setBlocksLoaded( true ), 250 ),
		};
	}, [] );

	return (
		<KubioEditorStateContext.Provider value={ contextValue }>
			{ children }
		</KubioEditorStateContext.Provider>
	);
};

const BlockListBlockEditorStateReady = createHigherOrderComponent(
	( BlockListBlock ) => {
		return ( props ) => {
			const { addEntityToCheck, blockLoaded } =
				useKubioEditorStateContext();

			const isBlockPreview = useIsBlockPreview();
			const rootElement = useRootElementContext();

			useEffect( () => {
				if ( isBlockPreview ) {
					return;
				}

				if ( templatePartsNames.includes( props.name ) ) {
					const { theme, slug } = props.attributes;
					if ( theme && slug ) {
						addEntityToCheck( {
							type: 'wp_template_part',
							id: `${ theme }//${ slug }`,
						} );
					}
				}
				// eslint-disable-next-line react-hooks/exhaustive-deps
			}, [] );

			useLayoutEffect( () => {
				if ( ! isBlockPreview ) {
					const ownerDocument = rootElement?.ownerDocument;
					const { requestIdleCallback, queueMicrotask } =
						ownerDocument?.defaultView || global;

					queueMicrotask( () => {
						requestIdleCallback( () => {
							blockLoaded();
						} );
					} );
				}
				// eslint-disable-next-line react-hooks/exhaustive-deps
			}, [] );

			return <BlockListBlock { ...props } />;
		};
	},
	'BlockListEditorStateReady'
);

addFilter(
	'editor.BlockListBlock',
	'kubio/style/BlockListEditorStateReady',
	BlockListBlockEditorStateReady,
	1
);

export { KubioEditorStateProvider, useKubioEditorStateContext };
