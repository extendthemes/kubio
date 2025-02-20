import {
	useBlockElementProps,
	withColibriDataAutoSave,
	withDynamicStyles,
	withStyledElements,
} from '@kubio/core';
import { dynamicStylesTransforms } from '@kubio/style-manager';
import { BlockContextProvider, useBlockProps } from '@wordpress/block-editor';
import { compose } from '@wordpress/compose';
import { useMemo, useRef } from '@wordpress/element';
import NamesOfBlocks from '../../../blocks-list';
import { useKubioInnerBlockProps } from '../../../common/hooks/use-kubio-inner-block-props';
import { AccordionFactory } from './default';
import { ElementsEnum } from './elements';

const ALLOWED_BLOCKS = [ NamesOfBlocks.ACCORDION_ITEM ];

const Component = ( { clientId, computed } ) => {
	const template = useMemo( () => AccordionFactory(), [ clientId ] );
	const { normalIcon, activeIcon, iconPosition } = computed;
	const ref = useRef();

	const blockContext = {
		id: clientId,
		normalIcon,
		activeIcon,
		iconPosition,
	};
	const outerProps = useBlockElementProps( ElementsEnum.OUTER );

	const innerBlocksProps = useKubioInnerBlockProps(
		{
			...outerProps,
			ref,
		},
		{
			templateLock: false,
			renderAppender: false,
			allowedBlocks: ALLOWED_BLOCKS,
			template,
		}
	);

	const props = useBlockProps( innerBlocksProps );

	return (
		<BlockContextProvider key={ blockContext.id } value={ blockContext }>
			<div { ...props } />
		</BlockContextProvider>
	);
};

const computed = ( dataHelper ) => {
	const accordionItemsHelpers = dataHelper.withChildren();
	const openByDefaultValues = accordionItemsHelpers.map( ( itemHelper ) =>
		itemHelper.getAttribute( 'openByDefault' )
	);
	const accordionItemsLength = accordionItemsHelpers.length;
	return {
		normalIcon: dataHelper.getProp( 'accordionItems.normalIcon' ),
		activeIcon: dataHelper.getProp( 'accordionItems.activeIcon' ),
		iconPosition: dataHelper.getProp( 'accordionItems.iconPosition' ),
		openMultipleItems: dataHelper.getProp( 'openMultipleItems' ),
		openByDefaultValues,
		accordionItemsLength,
	};
};

const AccordionCompose = compose(
	withColibriDataAutoSave( computed ),
	withDynamicStyles( ( dataHelper ) => {
		const spaceByMedia = dataHelper.getPropByMedia( 'vSpace', {} );

		return {
			[ ElementsEnum.VSPACE ]:
				dynamicStylesTransforms.vSpace( spaceByMedia ),
		};
	} ),
	withStyledElements()
);

const Accordion = AccordionCompose( Component );

export { Accordion };
