import { useOwnerDocumentContext } from '@kubio/core';
import { useCallback, useMemo } from '@wordpress/element';
import { renderAdditionalCSS as renderCSS } from './global-style-render';
import useGlobalDataEntity from './use-global-data-entity';

const useGlobalAdditionalCSS = ( defaultDoc = null ) => {
	const { getPathValue, setPathValue } = useGlobalDataEntity();
	const { ownerDocument: contextDoc } = useOwnerDocumentContext();
	const ownerDocument = defaultDoc || contextDoc;

	const additionalCSS = useMemo(
		() => getPathValue( 'additional_css' ),
		[ getPathValue ]
	);

	const setAdditionalCSS = useCallback(
		( nextValue ) => {
			setPathValue( 'additional_css', nextValue );
			renderCSS( nextValue, ownerDocument );
		},
		[ ownerDocument, setPathValue ]
	);

	return {
		additionalCSS,
		setAdditionalCSS,
	};
};

export default useGlobalAdditionalCSS;
