import { withColibriData, withStyledElements } from '@kubio/core';
import { compose } from '@wordpress/compose';
import { useRef } from '@wordpress/element';
import { useKubioInnerBlockProps } from '../../common/hooks/use-kubio-inner-block-props';
import { Content } from '../offscreen/inspector/content';
import { Style } from '../offscreen/inspector/style';
import { Toolbar } from './toolbar';

const Component = ( props ) => {
	const { StyledElements, isSelected } = props;

	const ref = useRef();
	const innerBlocksProps = useKubioInnerBlockProps(
		{ ref },
		{
			templateLock: false,
		}
	);

	return (
		<>
			{ isSelected && (
				<>
					<Toolbar />
					<Content { ...props } />
					<Style { ...props } />
				</>
			) }
			<StyledElements.Container { ...innerBlocksProps } ref={ ref } />
		</>
	);
};

export default compose( withColibriData(), withStyledElements() )( Component );
