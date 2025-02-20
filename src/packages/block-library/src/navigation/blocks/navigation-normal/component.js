import { compose } from '@wordpress/compose';
import {
	refreshOnParentChange,
	useBlockElementProps,
	useAncestorContext,
	withColibriDataAutoSave,
	withStyledElements,
	withRedirectSelectionToParent,
} from '@kubio/core';
import { ItemsFactory } from './default';
import { useMemo } from '@wordpress/element';
import { ElementsEnum } from './elements';
import { useKubioInnerBlockProps } from '../../../common/hooks/use-kubio-inner-block-props';
import { useNavigationContext } from '../../hooks';

const Component = ( { computed, StyledElements, clientId } ) => {
	const { hide } = computed;
	const template_ = useMemo( () => ItemsFactory(), [] );
	const template = useMemo(
		() => template_,
		[ clientId, template_?.length ]
	);
	const innerBlocksProps = useKubioInnerBlockProps(
		useBlockElementProps( ElementsEnum.OUTER, {
			style: {
				display: hide ? 'none' : '',
			},
		} ),
		{
			templateLock: false,
			renderAppender: false,
			template,
		}
	);
	return <StyledElements.Outer { ...innerBlocksProps } />;
};

const useComputed = ( dataHelper ) => {
	const { ancestor } = useAncestorContext();
	const { sameLayout } = useNavigationContext();
	return { hide: ! sameLayout && ancestor === 'sticky' };
};

const ItemsCompose = compose(
	refreshOnParentChange(),
	withColibriDataAutoSave( useComputed ),
	withStyledElements(),
	withRedirectSelectionToParent()
);

const Items = ItemsCompose( Component );

export { Items };
