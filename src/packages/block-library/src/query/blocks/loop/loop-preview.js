import { useDeepMemo } from '@kubio/core';
import { BlockEditorProvider, BlockList } from '@wordpress/block-editor';
import { createBlock } from '@wordpress/blocks';
import { useDispatch, useRegistry, useSelect } from '@wordpress/data';
import {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';
import classNames from 'classnames';
import _ from 'lodash';
import isEqual from 'react-fast-compare';
import NamesOfBlocks from '../../../blocks-list';
import { QueryContextProvider } from '../../query-content-provider';

const BlockListComponent = ( {
	className,
	loopAttributes,
	rowClientId,
	providerData,
	selectLoopBlock,
	forceRefreshParent,
} ) => {
	const registry = useRegistry();
	const memoizedAttributes = useDeepMemo( () => {
		return loopAttributes;
	}, [ loopAttributes ] );

	// update row preview attributes from the loop attributes using the registry provided by <BlockEditorProvider/> in <LoopPreview/>
	useEffect( () => {
		async function onUpdateAttrs() {
			await registry
				.dispatch( 'core/block-editor' )
				.updateBlockAttributes( rowClientId, memoizedAttributes );

			//the update does not trigger a refresh so we force a refresh manually
			forceRefreshParent();
		}
		onUpdateAttrs();
	}, [ memoizedAttributes, rowClientId ] );

	return (
		<QueryContextProvider
			{ ...providerData }
			selectLoopBlock={ selectLoopBlock }
		>
			<BlockList className={ className } />
		</QueryContextProvider>
	);
};

const LoopPreview = ( {
	className,
	blocks,
	providerData,
	loopAttributes,
	jsComponentProps,
} ) => {
	const originalSettings = useSelect(
		( select ) => select( 'core/block-editor' ).getSettings(),
		[]
	);

	const settings = useMemo(
		() => ( {
			...originalSettings,
			focusMode: false, // Disable "Spotlight mode".
			isPreviewMode: true,
		} ),
		[ originalSettings ]
	);

	const { selectBlock } = useDispatch( 'core/block-editor' );

	const { queryLoopClientId: clientId } = providerData;
	const selectLoopBlock = useCallback(
		() => selectBlock( clientId ),
		[ selectBlock, clientId ]
	);

	// create a row block to hold the loop items preview
	const [ renderedBlocks, setRenderedBlocks ] = useState( [
		createBlock( NamesOfBlocks.ROW, loopAttributes, [] ),
	] );

	const memoizedBlocks = useDeepMemo( () => {
		return blocks;
	}, [ blocks ] );
	// replace row preview inner blocks
	useEffect( () => {
		const existingBlocks = renderedBlocks[ 0 ].innerBlocks;
		if ( ! isEqual( existingBlocks, memoizedBlocks ) ) {
			const newRenderedBlocks = _.cloneDeep( renderedBlocks );
			const row = newRenderedBlocks[ 0 ];
			row.innerBlocks = memoizedBlocks;

			//we need to update the attributes used BlockEditorProvider because if we don't sometimes the attributes return
			//to the initial value. Also we update the attributes when we changes the inner blocks because if we update them
			//separately there is a weird transition where the blocks are updated one by one but every update takes 1-2s so
			//it does not look ok
			row.attributes = memoizedAttributes;
			_.set( newRenderedBlocks, [ 0, 'innerBlocks' ], memoizedBlocks );
			setRenderedBlocks( newRenderedBlocks );
		}
	}, [ memoizedBlocks ] );

	const rowClientId = renderedBlocks[ 0 ].clientId;

	const memoizedAttributes = useDeepMemo( () => {
		return loopAttributes;
	}, [ loopAttributes ] );
	const [ , setDummyState ] = useState();

	const useRefDummyTimeoutRef = useRef();

	const forceRefreshState = () => {
		clearTimeout( useRefDummyTimeoutRef.current );
		useRefDummyTimeoutRef.current = setTimeout( () => {
			// eslint-disable-next-line no-restricted-syntax -- forces a re-render, not an id
			setDummyState( Math.random() );
		}, 100 );
	};

	//cleanup timeout
	useEffect( () => {
		return () => {
			clearTimeout( useRefDummyTimeoutRef.current );
		};
	}, [] );

	if ( ! memoizedBlocks || memoizedBlocks.length === 0 ) {
		return null;
	}

	className = classNames(
		className,
		'kubio-loop-preview-block-list',
		'components-disabled'
	);
	return (
		<BlockEditorProvider value={ renderedBlocks } settings={ settings }>
			<BlockListComponent
				jsComponentProps={ jsComponentProps }
				className={ className }
				loopAttributes={ loopAttributes }
				rowClientId={ rowClientId }
				forceRefreshParent={ forceRefreshState }
				providerData={ providerData }
				selectLoopBlock={ selectLoopBlock }
			></BlockListComponent>
		</BlockEditorProvider>
	);
};
export { LoopPreview };
