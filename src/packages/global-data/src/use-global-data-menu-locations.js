import { deepmergeAll } from '@kubio/utils';
import { useSelect } from '@wordpress/data';
import { useMemo } from '@wordpress/element';
import { find, omit } from 'lodash';
import useGlobalDataEntity from './use-global-data-entity';
import { useDeepMemo } from '@kubio/core';

const menuLocationsPath = 'menuLocations';

const useGlobalDataMenuLocations = () => {
	const initialLocations = useSelect(
		( select ) => select( 'core' ).getMenuLocations() || [],
		[]
	);

	const { getPathValue, setPathValue } = useGlobalDataEntity();

	const locations = getPathValue( menuLocationsPath, initialLocations );

	const setLocations = ( nextValue ) => {
		setPathValue(
			menuLocationsPath,
			nextValue.map( ( location ) => omit( location, 'description' ) )
		);
	};

	const menuLocations = useDeepMemo(
		() =>
			locations.map( ( newLocation ) => {
				const { name } = newLocation;
				const initialLocation = find( initialLocations, { name } );

				return deepmergeAll( [ initialLocation, newLocation ] );
			} ),
		[ locations, initialLocations ]
	);

	return {
		menuLocations,
		setMenuLocations: setLocations,
	};
};

export default useGlobalDataMenuLocations;
