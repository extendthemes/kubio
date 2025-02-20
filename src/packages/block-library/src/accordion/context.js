import { createContext, useContext } from '@wordpress/element';

const AccordionContext = createContext( {} );
const useAccordionContext = () => {
	return useContext( AccordionContext );
};

export { AccordionContext, useAccordionContext };
