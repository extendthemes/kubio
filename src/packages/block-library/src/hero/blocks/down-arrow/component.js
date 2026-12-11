import { compose } from '@wordpress/compose';
import { withColibriData, withStyledElements } from '@kubio/core';
import { ElementsEnum } from './elements';
import { useKubioInnerBlockProps } from '../../../common/hooks/use-kubio-inner-block-props';
import NamesOfBlocks from '../../../blocks-list';
import { useSelect } from '@wordpress/data';

const ALLOWED_BLOCKS = [ NamesOfBlocks.ICON, NamesOfBlocks.BUTTON ];

const Component = ( props ) => {
	const { StyledElements } = props;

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

// the bounce moves the block, its outline and its toolbar: it stops while the arrow ( or its icon / button ) is edited
const useComputed = ( dataHelper, { clientId } ) => {
	const isEditing = useSelect(
		( select ) => {
			const { isBlockSelected, hasSelectedInnerBlock } =
				select( 'core/block-editor' );
			return (
				isBlockSelected( clientId ) ||
				hasSelectedInnerBlock( clientId, true )
			);
		},
		[ clientId ]
	);

	return { isEditing };
};

const stylesMapper = ( { dataHelper, computed } = {} ) => {
	return {
		[ ElementsEnum.OUTER ]: {
			className: () => {
				const classes = [];
				if (
					!! dataHelper.getProp( 'bounce' ) &&
					! computed?.isEditing
				) {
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
	withColibriData( useComputed ),
	withStyledElements( stylesMapper )
)( Component );
export { DownArrow };
