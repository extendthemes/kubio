import { omit } from 'lodash';

export const simplifyStructure = ( structure ) => {
	return structure.map( ( column ) => {
		const elements = ( column.elements || [] ).map( ( element ) =>
			omit( element, [ 'path', 'attributePath' ] )
		);

		return {
			...column,
			elements,
		};
	} );
};
