import {
	SELECTED_WITH_PARENT_ALWAYS,
	setBlockSelectedWithParent,
} from '@kubio/core-hooks';
import { store as blockEditorStore } from '@wordpress/block-editor';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useDispatch, useSelect } from '@wordpress/data';
import { useEffect } from '@wordpress/element';
import _ from 'lodash';
import { useMemo } from 'use-memo-one';
import { useIsBlockPreview, useOwnerDocumentContext } from '../..';

/**
 *
 * @param {*} parentBlocks
 * @param {*} param1
 * @return {import('react').ComponentType} A higher-order component.
 */
const withRedirectSelectionToParentCondition = (
	parentBlocks = [],
	{ skipKubioEditorCheck = false } = {}
) => {
	return createHigherOrderComponent(
		( WrappedComponent ) => ( ownProps ) => {
			const { clientId, isSelected } = ownProps;
			const parentClientId = useSelect(
				( select ) =>
					select( blockEditorStore ).getBlockRootClientId( clientId ),
				[ clientId ]
			);
			const { getBlocksByClientId } = useSelect(
				( select ) => select( blockEditorStore ),
				[]
			);
			const { selectBlock } = useDispatch( blockEditorStore.name );
			let parentBlockType = getBlocksByClientId( parentClientId );
			parentBlockType = _.get( parentBlockType, '0.name' );
			const parentBlockTypeFound =
				parentBlocks.includes( parentBlockType );
			const { ownerDocument } = useOwnerDocumentContext();

			const disableRedirection =
				! window.isKubioBlockEditor && ! skipKubioEditorCheck;

			const isBlockPreview = useIsBlockPreview();

			// disable hover / selected style
			useEffect( () => {
				// do nothing outside kubio editor
				if (
					! parentBlockTypeFound ||
					disableRedirection ||
					! ownerDocument ||
					isBlockPreview
				) {
					return;
				}

				const style = ownerDocument.createElement( 'style' );
				style.textContent = `[data-block="${ clientId }"]:after { display:none !important }`;
				ownerDocument.head.appendChild( style );
				return () => style.remove();
			}, [
				clientId,
				disableRedirection,
				isBlockPreview,
				ownerDocument,
				parentBlockTypeFound,
			] );

			// for the breadcrumb ( it greys out the blocks selected with their parent )
			const selectedWithParent =
				parentBlockTypeFound &&
				! disableRedirection &&
				!! ownerDocument &&
				! isBlockPreview;
			useEffect( () => {
				if ( ! selectedWithParent ) {
					return;
				}
				setBlockSelectedWithParent(
					clientId,
					SELECTED_WITH_PARENT_ALWAYS
				);
				return () => setBlockSelectedWithParent( clientId, false );
			}, [ clientId, selectedWithParent ] );

			useEffect( () => {
				if ( disableRedirection || ! ownerDocument || isBlockPreview ) {
					return;
				}

				if ( isSelected && parentBlockTypeFound ) {
					selectBlock( parentClientId );
				}
			}, [
				isSelected,
				parentBlockTypeFound,
				ownerDocument,
				disableRedirection,
				isBlockPreview,
				selectBlock,
				parentClientId,
			] );

			return (
				<WrappedComponent
					{ ...ownProps }
					kubioShouldRedirectToParent={ parentBlockTypeFound }
				/>
			);
		},
		'withRedirectSelectionToParentCondition'
	);
};

/**
 * @param {Object}   config
 * @param {boolean}  [config.skipKubioEditorCheck]
 * @param {Function} [config.shouldIgnore]
 * @return {import('react').ComponentType} A higher-order component.
 */
const withRedirectSelectionToParent = ( {
	skipKubioEditorCheck = false,
	shouldIgnore = () => false,
} = {} ) => {
	return createHigherOrderComponent(
		( WrappedComponent ) => ( ownProps ) => {
			const { clientId, isSelected } = ownProps;

			const { parentClientId, currentBlock } = useSelect(
				( select ) => {
					const { getBlockRootClientId, getBlock } = select(
						blockEditorStore.name
					);

					return {
						parentClientId: getBlockRootClientId( clientId ),
						currentBlock: getBlock( clientId ),
					};
				},
				[ clientId ]
			);
			const { selectBlock } = useDispatch( blockEditorStore.name );
			const { ownerDocument } = useOwnerDocumentContext();

			const disableRedirection =
				! window.isKubioBlockEditor && ! skipKubioEditorCheck;

			const ignore = useMemo(
				() => shouldIgnore( currentBlock, ownProps ),
				[ currentBlock, ownProps ]
			);

			// for the breadcrumb ( it greys out the blocks selected with their parent )
			const isBlockPreview = useIsBlockPreview();
			const selectedWithParent =
				! disableRedirection && ! ignore && ! isBlockPreview
					? SELECTED_WITH_PARENT_ALWAYS
					: false;
			useEffect( () => {
				if ( ! selectedWithParent ) {
					return;
				}
				setBlockSelectedWithParent( clientId, selectedWithParent );
				return () => setBlockSelectedWithParent( clientId, false );
			}, [ clientId, selectedWithParent ] );

			useEffect( () => {
				if ( disableRedirection || ! isSelected || ignore ) {
					return;
				}

				selectBlock( parentClientId );
			}, [
				isSelected,
				currentBlock,
				ownProps,
				disableRedirection,
				selectBlock,
				parentClientId,
				ignore,
			] );

			useEffect( () => {
				if ( disableRedirection || ! ownerDocument || ignore ) {
					return;
				}

				const style = ownerDocument.createElement( 'style' );
				style.textContent = `[data-block="${ clientId }"]:after { display:none !important }`;
				ownerDocument.head.appendChild( style );
				return () => style.remove();
			}, [ clientId, disableRedirection, ignore, ownerDocument ] );

			return (
				<WrappedComponent
					{ ...ownProps }
					kubioShouldRedirectToParent={ true }
				/>
			);
		},
		'withRedirectSelectionToParent'
	);
};
export {
	withRedirectSelectionToParent,
	withRedirectSelectionToParentCondition,
};
