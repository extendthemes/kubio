import { useSelect, select as globalSelect } from '@wordpress/data';
import { getBlockType } from '@wordpress/blocks';
import { useMemo } from '@wordpress/element';

const useBlockDataDetails2 = ( block ) => {
	const blockData = useMemo( () => {
		return {
			block,
			blockType: getBlockType( block.name ),
			blockData: {
				attributes: block.attributes,
			},
		};
	}, [ block.name, block.attributes ] );
	return blockData;
};

/**
 * Returns the details of a block ( used for the parent block ). It selects only the block name and attributes:
 * getBlock() returns the block with all its inner blocks and changes when any descendant changes ( e.g. on every
 * key press in a child text ), which would rerender all the children of the block.
 *
 * @param {string} clientId
 * @return {Object} The block details: { block: { clientId, name, attributes }, blockType, blockData: { attributes } }
 */
const useBlockDataDetails = ( clientId ) => {
	const { name, attributes } = useSelect(
		( select ) => {
			if ( ! clientId ) {
				return {};
			}

			const { getBlockName, getBlockAttributes } =
				select( 'core/block-editor' );

			const blockName = getBlockName( clientId );

			if ( blockName ) {
				return {
					name: blockName,
					attributes: getBlockAttributes( clientId ),
				};
			}

			// the block can be in the global registry ( e.g. the block is rendered in a preview )
			const globalBlockEditor = globalSelect( 'core/block-editor' );
			const globalBlockName = globalBlockEditor.getBlockName( clientId );

			if ( ! globalBlockName ) {
				return {};
			}

			return {
				name: globalBlockName,
				attributes: globalBlockEditor.getBlockAttributes( clientId ),
			};
		},
		[ clientId ]
	);

	const blockData = useMemo( () => {
		return {
			block: name ? { clientId, name, attributes } : undefined,
			blockType: name ? getBlockType( name ) : undefined,
			blockData: {
				attributes,
			},
		};
	}, [ clientId, name, attributes ] );
	return blockData;
};

export { useBlockDataDetails, useBlockDataDetails2 };
