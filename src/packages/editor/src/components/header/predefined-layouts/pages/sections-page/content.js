import { ModalLayout } from '../../modal-layout';
//import { SectionsList } from './sections-list';
import {
	ALL_TAG,
	cleanFontFamilyFromBlocks,
	findBlockByName,
	getNextSectionNameAndId,
	KubioSectionsTags,
	transformTemplateToBlock,
} from '@kubio/utils';
import { HERO_ACCENT_CATEGORY } from '@kubio/constants';
import { useDispatch, useSelect } from '@wordpress/data';
import { useCallback, useEffect, useMemo, useState } from '@wordpress/element';
import _, { find } from 'lodash';
import shortid from 'shortid';
import { useFilteredList } from '../../contexts';
import { useModalPages } from '../../pages';
import { scrollToBlockId } from '../../utils';
import { SectionsList } from './sections-list-infinite-scroll';
import { useDeepMemo } from '@kubio/core';
import { useSectionPageContext } from './sections-page-wrapper';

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
		const contentClientId = contentBlock?.clientId;

		const nrOfBlocksInsideContent =
			getBlockOrder( contentClientId )?.length;

		const sectionNameAndIdHooks = {
			getClientIdsWithDescendants,
			getBlock,
		};
		return {
			patternCategories: __experimentalBlockPatternCategories,
			contentClientId,
			nrOfBlocksInsideContent,
			sectionNameAndIdHooks,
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
	const refreshKey = useDeepMemo( () => {
		return shortid.generate();
	}, [ list ] );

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
