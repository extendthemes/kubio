import { createContext, useContext } from '@wordpress/element';

const TabContext = createContext( {} );
const useTabContext = () => {
	return useContext( TabContext );
};

export { TabContext, useTabContext };
