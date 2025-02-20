import { useDispatch, useSelect } from '@wordpress/data';
import RowEdit from '../row/edit';
import {
	useBlockProps,
	__experimentalBlockVariationPicker as BlockVariationPicker,
} from '@wordpress/block-editor';
import { createBlocksFromInnerBlocksTemplate } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';
import { BlockPlaceholder } from '@kubio/controls';
import NamesOfBlocks from '../blocks-list';
import { useCurrentInspectorTab } from '@kubio/inspectors';
import { useUIOverlayFocus } from '../common/hooks/use-ui-overlay-focus';
import { useCallback } from '@wordpress/element';

const Placeholder = ( { clientId, name, setAttributes } ) => {
	const { blockType, defaultVariation, variations } = useSelect(
		( select ) => {
			const {
				getBlockVariations,
				getBlockType,
				getDefaultBlockVariation,
			} = select( 'core/blocks' );

			return {
				blockType: getBlockType( name ),
				defaultVariation: getDefaultBlockVariation( name, 'block' ),
				variations: getBlockVariations( name, 'block' ),
			};
		},
		[ name ]
	);
	const { replaceInnerBlocks } = useDispatch( 'core/block-editor' );
	const blockProps = useBlockProps();
	return (
		<div { ...blockProps }>
			<BlockVariationPicker
				icon={ blockType?.icon?.src }
				label={ blockType?.title }
				variations={ variations }
				onSelect={ ( nextVariation = defaultVariation ) => {
					if ( nextVariation.attributes ) {
						setAttributes( nextVariation.attributes );
					}
					if ( nextVariation.innerBlocks ) {
						replaceInnerBlocks(
							clientId,
							createBlocksFromInnerBlocksTemplate(
								nextVariation.innerBlocks
							),
							false
						);
					}
				} }
			/>
		</div>
	);
};

function PaginationInsideBlogPost( { parentClientId } ) {
	const { selectBlock } = useDispatch( 'core/block-editor' );
	const [ , setDisplayedTab ] = useCurrentInspectorTab();
	const { debouncedShowOverlay } = useUIOverlayFocus();
	const onSelectPanel = () => {
		setDisplayedTab( 'content' );
		debouncedShowOverlay( '.kubio-section-post-list-panel' );
	};
	const blockProps = useBlockProps();
	const selectParent = async ( e ) => {
		e.preventDefault();
		e.stopPropagation();
		await selectBlock( parentClientId );
		onSelectPanel();
	};
	const title = (
		<span>
			{ __(
				'Pagination is not visible when post filtering is enabled. Click ',
				'kubio'
			) }
			<a onClick={ selectParent }>{ __( 'here', 'kubio' ) }</a>
			{ __( ' to change the post filtering settings', 'kubio' ) }
		</span>
	);
	return (
		<div { ...blockProps }>
			<BlockPlaceholder title={ title } isSmall={ true } />
		</div>
	);
}

const QueryPaginationEdit = ( props ) => {
	const { clientId, context = {} } = props;
	const { useMainQuery } = context;
	const { hasInnerBlocks, parentBlock } = useSelect(
		( select ) => {
			const { getBlocks, getBlockRootClientId, getBlock } =
				select( 'core/block-editor' );
			const parentId = getBlockRootClientId( clientId );
			const parentBlock = getBlock( parentId );
			return {
				parentBlock,
				hasInnerBlocks: !! getBlocks( clientId ).length,
			};
		},
		[ clientId ]
	);
	const isInsideQuery = parentBlock?.name === NamesOfBlocks.QUERY;
	let Component;
	if ( isInsideQuery && ! useMainQuery ) {
		Component = PaginationInsideBlogPost;
	} else {
		Component = hasInnerBlocks ? RowEdit : Placeholder;
	}

	return <Component { ...props } parentClientId={ parentBlock?.clientId } />;
};

export { QueryPaginationEdit };
