import { createHigherOrderComponent } from '@wordpress/compose';
import { createContext, useContext, useMemo } from '@wordpress/element';
import _ from 'lodash';

const DataHelperDefaultOptionsContext = createContext( {
	defaultOptions: {},
} );

const useDataHelperDefaultOptionsContext = ( overwrite = null ) => {
	const context = useContext( DataHelperDefaultOptionsContext );

	const finalContext = useMemo( () => {
		return overwrite ? _.merge( {}, context, overwrite ) : context;
	}, [ context, overwrite ] );

	return finalContext;
};

const defaultDataHelperDefaultOptions = {
	defaultOptions: { ancestor: '' },
};
const WithNoAncestorContext = createHigherOrderComponent(
	( WrappedComponent ) => ( ownProps ) => {
		const defaultsValue = useDataHelperDefaultOptionsContext(
			defaultDataHelperDefaultOptions
		);
		return (
			<DataHelperDefaultOptionsContext.Provider value={ defaultsValue }>
				<WrappedComponent { ...ownProps } />
			</DataHelperDefaultOptionsContext.Provider>
		);
	},
	'WithNoAncestorContext'
);

export {
	DataHelperDefaultOptionsContext,
	useDataHelperDefaultOptionsContext,
	WithNoAncestorContext,
};
