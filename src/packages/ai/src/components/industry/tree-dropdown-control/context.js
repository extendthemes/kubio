import { createContext, useContext } from '@wordpress/element';

const TreeDropdownContext = createContext( {} );

const useTreeDropdownContext = () => {
	return useContext( TreeDropdownContext );
};

export { TreeDropdownContext, useTreeDropdownContext };
