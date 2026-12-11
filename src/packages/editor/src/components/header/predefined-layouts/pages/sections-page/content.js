import { ModalLayout } from '../../modal-layout';
//import { SectionsList } from './sections-list';
import { HERO_ACCENT_CATEGORY } from '@kubio/constants';
import {
	cleanFontFamilyFromBlocks,
	findBlockByName,
	getNextSectionNameAndId,
	transformTemplateToBlock,
	generateId,
} from '@kubio/utils';
import { useDispatch, useSelect } from '@wordpress/data';
import { useCallback, useMemo } from '@wordpress/element';
import _, { find } from 'lodash';
import { useFilteredList } from '../../contexts';
import { useModalPages } from '../../pages';
import { scrollToBlockId } from '../../utils';
import { SectionsList } from './sections-list-infinite-scroll';

const Content = () => {
	const { list } = useFilteredList();
	const { initialParams, activePage } = useModalPages();
	const onCustomActionFunction = _.get( initialParams, [
		activePage,
		'onActionFunc',
	] );

	const { insertBlocks } = useDispatch( 'core/block-editor' );

	const {
		contentClientId,
		nrOfBlocksInsideContent,
		patternCategories,
		sectionNameAndIdHooks,
	} = useSelect( ( select ) => {
		const {
			getBlocks,
			getBlockOrder,
			getClientIdsWithDescendants,
			getBlock,
		} = select( 'core/block-editor' );
		const { __experimentalBlockPatternCategories } =
			select( 'core/block-editor' ).getSettings();
		const blocks = getBlocks() || [];

		const contentBlock = findBlockByName( blocks, 'core/post-content' );
		const contentBlockClientId = contentBlock?.clientId;

		return {
			patternCategories: __experimentalBlockPatternCategories,
			contentClientId: contentBlockClientId,
			nrOfBlocksInsideContent:
				getBlockOrder( contentBlockClientId )?.length,
			sectionNameAndIdHooks: {
				getClientIdsWithDescendants,
				getBlock,
			},
		};
	}, [] );
	const { onClose = _.noop } = useModalPages();
	const onClickOnSection = useCallback(
		async ( pattern ) => {
			const blockContent = pattern?.content;
			let block = transformTemplateToBlock( blockContent );

			block = addIdAndNameToSections( {
				pattern,
				block,
				hooks: sectionNameAndIdHooks,
				patternCategories,
			} );
			let insertIndex = nrOfBlocksInsideContent;
			if ( pattern.categories.indexOf( HERO_ACCENT_CATEGORY ) !== -1 ) {
				insertIndex = 0;
			}
			// setInitialDemoPartId(item?.uniqueId);
			// onSelectDemo(item?.demoSiteSlug);
			await insertBlocks(
				cleanFontFamilyFromBlocks( block ),
				insertIndex,
				contentClientId,
				false
			);
			onClose();
			if ( block?.clientId ) {
				scrollToBlockId( block?.clientId );
			}
		},
		[
			contentClientId,
			nrOfBlocksInsideContent,
			insertBlocks,
			onClose,
			patternCategories,
			sectionNameAndIdHooks,
		]
	);

	//refresh the component when changes are made to redo the infinite scroll from scratch
	// compare only the patterns names, a deep compare reads the ( lazy and big ) content of every pattern in the list
	const listKey = list.map( ( item ) => item.name ).join( '|' );
	const refreshKey = useMemo( () => {
		return generateId();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ listKey ] );

	const onActionFunction = useCallback(
		async ( section ) => {
			if ( ! onCustomActionFunction ) {
				onClickOnSection( section );
				return;
			}
			onCustomActionFunction( section );
			onClose();
		},
		[ onCustomActionFunction, onClose, onClickOnSection ]
	);
	return (
		<ModalLayout.Page.Content>
			<SectionsList
				key={ refreshKey }
				list={ list }
				onSelect={ onActionFunction }
			/>
		</ModalLayout.Page.Content>
	);
};

function addIdAndNameToSections( {
	block,
	pattern,
	patternCategories,
	hooks,
} ) {
	const { categories } = pattern;
	const categoryName = categories?.[ 0 ] ?? '__undefined__category__';
	const categoryLabel =
		find( patternCategories, {
			name: categoryName,
		} )?.label ?? 'Custom Section';

	const { anchor, name } = getNextSectionNameAndId( categoryLabel, hooks );

	if ( block.name === 'kubio/section' ) {
		block = {
			...block,
			attributes: {
				...block.attributes,
				anchor,
				attrs: {
					...block.attributes.attrs,
					name,
				},
			},
		};
	}

	return block;
}

export { Content };
