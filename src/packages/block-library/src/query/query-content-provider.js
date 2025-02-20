import { createContext, useContext } from '@wordpress/element';

const QueryContext = createContext();

const QueryContextProvider = ( { children, ...props } ) => (
	<QueryContext.Provider value={ props }>{ children }</QueryContext.Provider>
);

const useQueryContext = () => {
	return useContext( QueryContext );
};

export { QueryContextProvider, useQueryContext };
