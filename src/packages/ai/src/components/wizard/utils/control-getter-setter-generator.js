import { get, set } from 'lodash';

const getterSetterGenerator = ( data, path, update, fallback = '' ) => {
	return {
		value: get( data, path, fallback ),
		onChange: ( nextValue ) => {
			const change = set( {}, path, nextValue );
			update( change );
		},
	};
};

export { getterSetterGenerator };
