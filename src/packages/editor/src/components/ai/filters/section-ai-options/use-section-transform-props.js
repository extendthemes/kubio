import { useKubioBlockContext } from '@kubio/core';

import { useAIData } from '@kubio/ai';
import { getNamesOfBlocks } from '@kubio/block-library';
import { normalizeCategorySlug } from '@kubio/block-patterns';
import { useDispatch, useSelect } from '@wordpress/data';
import { useMemo } from '@wordpress/element';
import _, { first } from 'lodash';

const { HEADER, FOOTER } = getNamesOfBlocks();

const useSectionTransformProps = () => {
	const { dataHelper } = useKubioBlockContext();
	const currentClientId = dataHelper.clientId;
	const [ { pageContext, siteContext, pageTitle }, setAIData ] = useAIData();

	const {
		replaceBlocks,
		replaceInnerBlocks,
		selectBlock,
		clearSelectedBlock,
	} = useDispatch( 'core/block-editor' );

	const { block, innerBlocks, isFrontPage } = useSelect(
		( select ) => {
			const { getBlockParentsByBlockName, getBlock } =
				select( 'core/block-editor' );
			const { getIsFrontPage = _.noop } =
				select( 'kubio/edit-site' ) || {};

			// check if block is in header, than use the header as transformation block
			const blockClientId = first(
				getBlockParentsByBlockName( currentClientId, [
					HEADER,
					FOOTER,
				] ) || []
			);
			const block_ = getBlock( blockClientId || currentClientId );

			return {
				block: block_,
				innerBlocks: select( 'core/block-editor' ).getBlocks(
					block_.clientId
				),
				isFrontPage: getIsFrontPage(),
			};
		},
		[ currentClientId ]
	);

	const sectionCategory = useMemo( () => {
		let defaultCategory = (
			dataHelper.getAttribute( 'anchor', 'section' ) || 'section'
		).replace( /\-\d+/, '' );
		defaultCategory = normalizeCategorySlug( defaultCategory );

		return dataHelper.getAttribute(
			'kubioAI.meta.category',
			defaultCategory
		);
	}, [ dataHelper ] );

	return useMemo(
		() => ( {
			clientId: block.clientId,
			sectionCategory,
			pageContext,
			siteContext,
			pageTitle,
			replaceBlocks,
			replaceInnerBlocks,
			block,
			innerBlocks,
			name: block.name,
			selectBlock,
			clearSelectedBlock,
			isFrontPage,
			dataHelper,
			setAIData,
		} ),
		[
			block,
			sectionCategory,
			pageContext,
			siteContext,
			pageTitle,
			replaceBlocks,
			replaceInnerBlocks,
			innerBlocks,
			selectBlock,
			clearSelectedBlock,
			isFrontPage,
			dataHelper,
			setAIData,
		]
	);
};

export { useSectionTransformProps };
