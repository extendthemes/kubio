import { createContext, memo, useContext } from '@wordpress/element';
import { useGlobalDataEntityRecord } from './use-global-data-entity';
const defaultValue = {};
const KubioGlobalDataContext = createContext( defaultValue );
const useKubioGlobalDataContext = () => {
	return useContext( KubioGlobalDataContext );
};

const KubioGlobalDataContextProvider = memo( ( { children } ) => {
	const record = useGlobalDataEntityRecord();

	return (
		<KubioGlobalDataContext.Provider
			value={ {
				global: record,
			} }
		>
			{ children }
		</KubioGlobalDataContext.Provider>
	);
} );
export {
	KubioGlobalDataContext,
	KubioGlobalDataContextProvider,
	useKubioGlobalDataContext,
};
