import { compose } from '@wordpress/compose';

import {
	withColibriData,
	withRedirectSelectionToParent,
	withStyledElements,
} from '@kubio/core';
import NamesOfBlocks from '../../../blocks-list';
import { useKubioInnerBlockProps } from '../../../common/hooks/use-kubio-inner-block-props';
const ALLOWED_BLOCKS = [ NamesOfBlocks.TAB_ITEM ];

const Component = ( { StyledElements } ) => {
	const innerBlocksProps = useKubioInnerBlockProps(
		{},
		{
			templateLock: false,
			renderAppender: false,
			allowedBlocks: ALLOWED_BLOCKS,
		}
	);
	return <StyledElements.Outer { ...innerBlocksProps } />;
};

const TabItemsCompose = compose(
	withColibriData(),
	withStyledElements(),
	withRedirectSelectionToParent( { skipKubioEditorCheck: true } )
);

const TabItems = TabItemsCompose( Component );

export { TabItems };
