import {
	composeBlockWithStyle,
	useUndoTrapDispatch,
	withColibriDataAutoSave,
	withContainerBase,
	withDynamicStyles,
	withStyledElements,
} from '@kubio/core';
import { dynamicStylesTransforms } from '@kubio/style-manager';
import { compose } from '@wordpress/compose';
import { useEffect } from '@wordpress/element';
import NamesOfBlocks from '../../../blocks-list';
import { useKubioInnerBlockProps } from '../../../common/hooks/use-kubio-inner-block-props';
import { NavigationElementsEnum } from './elements';
import { useOnCanvasResize } from './resize-hook';

const ALLOWED_BLOCKS = [
	NamesOfBlocks.NAVIGATION_TOP_BAR,
	NamesOfBlocks.NAVIGATION_SECTION,
];

const BLOCKS_TEMPLATE = [
	composeBlockWithStyle( NamesOfBlocks.NAVIGATION_SECTION, {
		attributes: {},
	} ),
];

const Component = ( props ) => {
	const { StyledElements, Separators, Background } = props;

	useOnCanvasResize();

	const innerBlockProps = useKubioInnerBlockProps(
		{},
		{
			renderAppender: false,
			templateLock: false,
			// template: BLOCKS_TEMPLATE,
			allowedBlocks: ALLOWED_BLOCKS,
		}
	);

	return (
		<StyledElements.Outer>
			<Background />
			<Separators />
			<div { ...innerBlockProps } />
		</StyledElements.Outer>
	);
};

const useStylesMapper = ( props = {} ) => {
	const { computed = {} } = props;
	return {
		[ NavigationElementsEnum.NAVIGATION_CONTAINER ]: {
			className: () => {
				const classes = [];
				if ( computed.overlap ) {
					classes.push( 'h-navigation_overlap' );
				}

				if ( computed.isChangingLayout ) {
					classes.push( 'is-changing-layout' );
				}

				return classes;
			},
		},
	};
};

const useComputed = ( dataHelper, ownProps ) => {
	const noAncestor = {
		ancestor: '',
	};
	return {
		overlap: dataHelper.getProp( 'overlap', false, noAncestor ),
		verticalAlignByMedia: dataHelper.getPropByMedia(
			'verticalAlign',
			{},
			noAncestor
		),
		widthType: dataHelper.getProp( 'width', undefined, noAncestor ),
		isChangingLayout: dataHelper.getContextProp(
			'isChangingLayout',
			false
		),
	};
};

const NavigationCompose = compose(
	withColibriDataAutoSave( useComputed ),
	withStyledElements( useStylesMapper ),
	withContainerBase()
);

const Navigation = NavigationCompose( Component );
export { Navigation, BLOCKS_TEMPLATE as template };
