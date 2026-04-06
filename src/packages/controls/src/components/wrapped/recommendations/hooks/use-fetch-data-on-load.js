import { useEffect } from '@wordpress/element';
import _ from 'lodash';
//use if inited when the component renders fetch data
const useFetchDataOnLoad = ( {
	inited,
	pluginIsActive,
	fetchItemsList,
	itemsList,
} ) => {
	useEffect( () => {
		if ( pluginIsActive && _.isEmpty( itemsList ) && inited ) {
			fetchItemsList();
		}
	}, [] );
};

export { useFetchDataOnLoad };
