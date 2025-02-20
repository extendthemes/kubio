import { compose } from '@wordpress/compose';
import _ from 'lodash';
import {
	useBlockElementProps,
	withColibriData,
	withDynamicStyles,
	withStyledElements,
} from '@kubio/core';
import { useBlockProps } from '@wordpress/block-editor';
import { ElementsEnum } from './elements';
import NamesOfBlocks from '../../../blocks-list';
import { TabDefault } from './default';
import { dynamicStylesTransforms } from '@kubio/style-manager';
import { getLayoutClasses, computeTabsItemsWidthClasses } from '../../config';
import { useRef, useEffect } from '@wordpress/element';
import { useKubioInnerBlockProps } from '../../../common/hooks/use-kubio-inner-block-props';
const ALLOWED_BLOCKS = [
	NamesOfBlocks.TAB_NAVIGATION,
	NamesOfBlocks.TAB_ITEMS,
];
const template = TabDefault;

const Component = ( { StyledElements, isSelected } ) => {
	const ref = useRef();

	const outerProps = useBlockElementProps( ElementsEnum.OUTER );
	const innerBlocksProps = useKubioInnerBlockProps(
		{
			...outerProps,
		},
		{
			templateLock: true,
			renderAppender: false,
			allowedBlocks: ALLOWED_BLOCKS,
			template,
		}
	);

	useEffect( () => {
		if ( isSelected ) {
			ref.current?.focus?.();
		}
	}, [ isSelected ] );

	const props = useBlockProps( innerBlocksProps );

	return <StyledElements.Outer { ...props } ref={ ref } />;
};

const useStylesMapper = ( { computed } ) => {
	const { layout, tabItemsWidth } = computed;
	return {
		[ ElementsEnum.OUTER ]: {
			className: () => {
				return getLayoutClasses( layout ).concat(
					computeTabsItemsWidthClasses( tabItemsWidth, layout )
				);
			},
		},
	};
};

const computed = ( dataHelper ) => {
	return {
		layout: dataHelper.getProp( 'layout' ),
		tabItemsWidth: dataHelper.getPropByMedia( 'tabItemsWidth' ),
	};
};

const TabCompose = compose(
	withColibriData( computed ),
	withDynamicStyles( ( dataHelper ) => {
		const spaceByMedia = dataHelper.getPropByMedia( 'vSpace', {} );
		return {
			[ ElementsEnum.VSPACE ]:
				dynamicStylesTransforms.vSpace( spaceByMedia ),
		};
	} ),
	withStyledElements( useStylesMapper )
);

const Tab = TabCompose( Component );

export { Tab };
