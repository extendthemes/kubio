import { memo, useContext, useMemo, useState } from '@wordpress/element';

import { createContext } from '@wordpress/element';
import {
	modalPagesValues,
	modalPagesOptions,
	useModalPages,
} from '../page-renderer/use-modal-pages';

const defaultContextValue = {
	value: null,
};

const ActiveTabContext = createContext( defaultContextValue );

const ActiveTabContextWrapper = memo( ( { children } ) => {
	const { previousActivePage } = useModalPages();
	const [ activeTab, setActiveTab ] = useState( previousActivePage );

	const contextValue = useMemo( () => {
		return {
			activeTab,
			setActiveTab,
		};
	}, [ activeTab, setActiveTab ] );

	return (
		<ActiveTabContext.Provider value={ contextValue }>
			{ children }
		</ActiveTabContext.Provider>
	);
} );

const useActiveTab = () => {
	return useContext( ActiveTabContext );
};
const modalPagesOptionsWithoutFavorites = modalPagesOptions.filter(
	( { value } ) => value !== modalPagesValues.favorites
);
export {
	ActiveTabContextWrapper,
	useActiveTab,
	modalPagesValues,
	modalPagesOptionsWithoutFavorites,
};
