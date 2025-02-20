import { compose } from '@wordpress/compose';
import { withColibriData, withStyledElements } from '@kubio/core';
import { ElementsEnum } from './elements';
import { useKubioInnerBlockProps } from '../../../common/hooks/use-kubio-inner-block-props';
import NamesOfBlocks from '../../../blocks-list';
import { useDispatch } from '@wordpress/data';

const ALLOWED_BLOCKS = [ NamesOfBlocks.ICON, NamesOfBlocks.BUTTON ];

const Component = ( props ) => {
	const { StyledElements, computed } = props;

	const innerBlocksProps = useKubioInnerBlockProps(
		{},
		{
			templateLock: false,
			renderAppender: false,
			allowedBlocks: ALLOWED_BLOCKS,
			orientation: 'horizontal',
		}
	);

	return (
		<>
			<StyledElements.Outer>
				<StyledElements.Inner>
					<div { ...innerBlocksProps } />
				</StyledElements.Inner>
			</StyledElements.Outer>
		</>
	);
};

const stylesMapper = ( { dataHelper } = {} ) => {
	return {
		[ ElementsEnum.OUTER ]: {
			className: () => {
				const classes = [];
				if ( !! dataHelper.getProp( 'bounce' ) ) {
					classes.push( 'move-down-bounce' );
				}
				return classes.join( ' ' );
			},
		},
		[ ElementsEnum.INNER ]: {
			className: () => {
				const classes = [];

				return classes;
			},
		},
	};
};

const DownArrow = compose(
	withColibriData(),
	withStyledElements( stylesMapper )
)( Component );
export { DownArrow };
