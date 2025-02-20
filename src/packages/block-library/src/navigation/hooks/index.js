import { createContext, useContext } from '@wordpress/element';

const NavigationContext = createContext( {
	sameLayout: true,
} );

function useNavigationContext() {
	return useContext( NavigationContext );
}

export { useNavigationContext, NavigationContext };
