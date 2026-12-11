import { InnerBlocks } from '@wordpress/block-editor';
import { compose } from '@wordpress/compose';
import { useRef } from '@wordpress/element';
import { MenuInspector } from '../inspector';
import { Toolbar } from '../toolbar';

import { withColibriDataAutoSave, withStyledElements } from '@kubio/core';
import { useKubioInnerBlockProps } from '../../common/hooks/use-kubio-inner-block-props';
import NamesOfBlocks from '../../blocks-list';

const ALLOWED_BLOCKS = [ NamesOfBlocks.MENU_ITEMS ];

const ComponentEdit = ( props ) => {
	const { StyledElements } = props;

	const ref = useRef();

	const innerBlocksProps = useKubioInnerBlockProps(
		{ ref },
		{
			templateLock: false,
			allowedBlocks: ALLOWED_BLOCKS,
		}
	);

	return (
		<>
			<MenuInspector { ...props } />
			<Toolbar />
			<StyledElements.Outer { ...innerBlocksProps } ref={ ref } />
		</>
	);
};

const ComponentSave = () => {
	return <InnerBlocks.Content />;
};

const AccordionMenuEdit = compose(
	withColibriDataAutoSave( () => {} ),
	withStyledElements()
)( ComponentEdit );

const AccordionMenuSave = compose()( ComponentSave );

export { AccordionMenuEdit as edit, AccordionMenuSave as save };
