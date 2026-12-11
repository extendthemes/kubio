import { createContext, useContext, useState } from '@wordpress/element';

const effectsPanelOpened = createContext( {
	state: false,
	setState: () => {
		//noop
	},
} );

export const useEffectsToolbarPanelState = () => {
	return useContext( effectsPanelOpened );
};

export const EffectsToolbarPanelStateProvider = ( { children } ) => {
	const [ state, setState ] = useState( false );

	return (
		<effectsPanelOpened.Provider value={ { state, setState } }>
			{ children }
		</effectsPanelOpened.Provider>
	);
};
