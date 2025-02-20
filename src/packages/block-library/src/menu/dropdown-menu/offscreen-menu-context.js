import { createContext, useContext, useState } from '@wordpress/element';

const OffScreenMenuContext = createContext();

const OffScreenMenuContextProvider = ( { children } ) => {
	const [ displayOffScreen, toggleDisplayOffscreen ] = useState( false );

	return (
		<OffScreenMenuContext.Provider
			value={ {
				displayOffScreen,
				toggleDisplayOffscreen,
			} }
		>
			{ children }
		</OffScreenMenuContext.Provider>
	);
};

const useOffscreenContext = () => {
	return useContext( OffScreenMenuContext );
};

export { OffScreenMenuContextProvider, useOffscreenContext };
