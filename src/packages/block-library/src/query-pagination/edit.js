import { BlockPlaceholder } from '@kubio/controls';
import {
	// eslint-disable-next-line @wordpress/no-unsafe-wp-apis
	__experimentalBlockVariationPicker as BlockVariationPicker,
	useBlockProps,
} from '@wordpress/block-editor';
import { createBlocksFromInnerBlocksTemplate } from '@wordpress/blocks';
import { useDispatch, useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import { createInterpolateElement } from '@wordpress/element';
import NamesOfBlocks from '../blocks-list';
import RowEdit from '../row/edit';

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

	const blockProps = useBlockProps();
	const selectParent = async ( e ) => {
		e.preventDefault();
		e.stopPropagation();
		await selectBlock( parentClientId );
	};
	const title = (
		<span>
			{ createInterpolateElement(
				// translators: <a>here</a> is a link that selects the parent block ( the posts block ), where post filtering is set
				__(
					'Pagination is not visible when post filtering is enabled. Click <a>here</a> to change the post filtering settings.',
					'kubio'
				),
				{
					a: (
						// eslint-disable-next-line jsx-a11y/anchor-is-valid, jsx-a11y/anchor-has-content -- an inline link in the placeholder text; createInterpolateElement fills in its text
						<a
							role="button"
							tabIndex={ 0 }
							onClick={ selectParent }
							onKeyDown={ ( event ) => {
								if (
									event.key === 'Enter' ||
									event.key === ' '
								) {
									selectParent( event );
								}
							} }
						/>
					),
				}
			) }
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
			return {
				parentBlock: getBlock( parentId ),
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
