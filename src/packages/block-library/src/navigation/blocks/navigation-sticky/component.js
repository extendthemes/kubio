import { compose } from '@wordpress/compose';

import {
	refreshOnParentChange,
	useBlockElementProps,
	useAncestorContext,
	withColibriData,
	withStyledElements,
	withRedirectSelectionToParent,
} from '@kubio/core';
import { ItemsFactory } from './default';
import { useMemo } from '@wordpress/element';
import { ElementsEnum } from '../navigation-normal/elements';
import { useKubioInnerBlockProps } from '../../../common/hooks/use-kubio-inner-block-props';
const Component = ( { computed, StyledElements, clientId } ) => {
	const { showSticky } = computed;

	const template = useMemo( () => ItemsFactory(), [ clientId ] );

	const innerBlocksProps = useKubioInnerBlockProps(
		useBlockElementProps( ElementsEnum.OUTER, {
			style: {
				display: showSticky ? '' : 'none',
			},
		} ),
		{
			templateLock: false,
			renderAppender: false,
			template,
		}
	);
	return (
		<>
			<StyledElements.Outer { ...innerBlocksProps } />
		</>
	);
};

const useComputed = ( dataHelper, ownProps ) => {
	const { ancestor } = useAncestorContext();
	return { showSticky: ancestor === 'sticky' };
};

const ItemsCompose = compose(
	refreshOnParentChange(),
	withColibriData( useComputed ),
	withStyledElements(),
	withRedirectSelectionToParent()
);

const Items = ItemsCompose( Component );

export { Items };
