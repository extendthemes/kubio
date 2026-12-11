import { useSelect } from '@wordpress/data';
import {
	cloneBlock,
	createBlock,
	createBlocksFromInnerBlocksTemplate,
	store as blocksStore,
} from '@wordpress/blocks';
import { useMemo } from '@wordpress/element';
// kubio start: the PRO tag on PRO blocks in the free build
import { ProItem } from '@kubio/pro';
import _ from 'lodash';
// kubio end
import { searchBlockItems } from '../components/inserter/search-items';
import useBlockTypesState from '../components/inserter/hooks/use-block-types-state';
import BlockIcon from '../components/block-icon';
import { store as blockEditorStore } from '../store';
import { orderBy } from '../utils/sorting';
import { orderInserterBlockItems } from '../utils/order-inserter-block-items';

const noop = () => {};
const SHOWN_BLOCK_TYPES = 9;

/**
 * Creates a blocks repeater for replacing the current block with a selected block type.
 *
 * @return {Object} A blocks completer.
 */
function createBlockCompleter() {
	return {
		name: 'blocks',
		className: 'block-editor-autocompleters__block',
		triggerPrefix: '/',

		useItems( filterValue ) {
			const {
				rootClientId,
				selectedBlockId,
				prioritizedBlocks,
				// kubio: the block types, for the PRO tag
				blockTypes,
			} = useSelect( ( select ) => {
				const {
					getSelectedBlockClientId,
					getBlock,
					getBlockListSettings,
					getBlockRootClientId,
				} = select( blockEditorStore );
				// kubio: getBlockTypes, for the PRO tag
				const { getActiveBlockVariation, getBlockTypes } =
					select( blocksStore );
				const selectedBlockClientId = getSelectedBlockClientId();
				const { name: blockName, attributes } = getBlock(
					selectedBlockClientId
				);
				const activeBlockVariation = getActiveBlockVariation(
					blockName,
					attributes
				);
				const _rootClientId = getBlockRootClientId(
					selectedBlockClientId
				);
				return {
					selectedBlockId: activeBlockVariation
						? `${ blockName }/${ activeBlockVariation.name }`
						: blockName,
					rootClientId: _rootClientId,
					prioritizedBlocks:
						getBlockListSettings( _rootClientId )
							?.prioritizedInserterBlocks,
					// kubio: the block types, for the PRO tag
					blockTypes: getBlockTypes(),
				};
			}, [] );
			const [ items, categories, collections ] = useBlockTypesState(
				rootClientId,
				noop,
				true
			);

			// kubio start: the block types by name, for the PRO tag
			const blockTypesByBlockName = useMemo( () => {
				return _.keyBy( blockTypes, 'name' );
			}, [ blockTypes ] );
			// kubio end

			const filteredItems = useMemo( () => {
				const initialFilteredItems = !! filterValue.trim()
					? searchBlockItems(
							items,
							categories,
							collections,
							filterValue
						)
					: orderInserterBlockItems(
							orderBy( items, 'frecency', 'desc' ),
							prioritizedBlocks
						);

				// kubio: the .map() flags the PRO blocks in the free build
				return initialFilteredItems
					.filter( ( item ) => item.id !== selectedBlockId )
					.slice( 0, SHOWN_BLOCK_TYPES )
					.map( ( item ) => {
						let isProOnFree = false;

						//#if !pro
						isProOnFree = _.get(
							blockTypesByBlockName,
							[ item.name, 'isPro' ],
							false
						);

						//#endif

						return {
							...item,
							isProOnFree,
						};
					} );
			}, [
				filterValue,
				selectedBlockId,
				items,
				categories,
				collections,
				prioritizedBlocks,
				// kubio: the PRO tag
				blockTypesByBlockName,
			] );

			const options = useMemo(
				() =>
					filteredItems.map( ( blockItem ) => {
						// kubio: isProOnFree, for the PRO tag
						const { title, icon, isDisabled, isProOnFree } =
							blockItem;
						return {
							key: `block-${ blockItem.id }`,
							value: blockItem,
							label: (
								// kubio: ProItem instead of a fragment ( the PRO tag, the Kubio row class )
								<ProItem
									className="kubio-autocomplete-item kubio-pro-item--small"
									item={ isProOnFree }
								>
									<BlockIcon
										key="icon"
										icon={ icon }
										showColors
									/>
									{ title }
								</ProItem>
							),
							isDisabled,
						};
					} ),
				[ filteredItems ]
			);

			return [ options ];
		},
		allowContext( before, after ) {
			return ! ( /\S/.test( before ) || /\S/.test( after ) );
		},
		getOptionCompletion( inserterItem ) {
			const {
				name,
				initialAttributes,
				innerBlocks,
				innerContent,
				syncStatus,
				blocks,
			} = inserterItem;

			return {
				action: 'replace',
				value:
					syncStatus === 'unsynced'
						? ( blocks ?? [] ).map( ( block ) =>
								cloneBlock( block )
							)
						: createBlock(
								name,
								initialAttributes,
								createBlocksFromInnerBlocksTemplate(
									innerBlocks
								),
								innerContent
							),
			};
		},
	};
}

/**
 * Creates a blocks repeater for replacing the current block with a selected block type.
 *
 * @return {Object} A blocks completer.
 */
export default createBlockCompleter();
