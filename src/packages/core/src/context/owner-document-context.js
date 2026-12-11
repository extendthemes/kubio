import { createContext, useContext } from '@wordpress/element';

const OwnerDocumentContext = createContext( {
	ownerDocument: null,
} );

const useOwnerDocumentContext = () => {
	return useContext( OwnerDocumentContext );
};

export { OwnerDocumentContext, useOwnerDocumentContext };
