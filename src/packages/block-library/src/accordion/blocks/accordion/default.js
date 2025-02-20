import { composeBlockWithStyle } from '@kubio/core';
import NamesOfBlocks from '../../../blocks-list';
import { generateSlug } from '@kubio/utils';

const accordionItemFactory = ( title ) =>
	composeBlockWithStyle( NamesOfBlocks.ACCORDION_ITEM, {
		attributes: {
			title,
			slug: generateSlug( title ),
		},
	} );
const AccordionFactory = () => {
	return [
		accordionItemFactory( 'Accordion item 1' ),
		accordionItemFactory( 'Accordion item 2' ),
		accordionItemFactory( 'Accordion item 3' ),
	];
};
export { AccordionFactory };
