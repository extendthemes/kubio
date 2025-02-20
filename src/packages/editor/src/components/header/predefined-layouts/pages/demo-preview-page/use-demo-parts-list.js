import {
	createContext,
	memo,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';
import _ from 'lodash';

import { getDemoParts } from '../../utils';
import { useDemoSitesData } from '../../contexts';

const demoPartsDefaultValue = {
	currentDemoParts: [],
	demoPartsIsLoaded: false,
	selectedDemoPart: null,
	setSelectedDemoPart: _.noop,
};

const DemoPartsContext = createContext( demoPartsDefaultValue );

const DemoPartsContextWrapper = memo( ( { children } ) => {
	const {
		selectedDemoSlug,
		initialDemoPart,
		setInitialDemoPart,
		demosPartsPerSlug,
		demoPartsIsLoaded,
		currentDemoSite,
	} = useDemoSitesData();

	const currentDemoParts = useMemo( () => {
		return _.get( demosPartsPerSlug, currentDemoSite?.slug, [] );
	}, [ currentDemoSite, demosPartsPerSlug ] );

	const relatedDemoSite = currentDemoSite?.relatedDemoSite;

	const relatedDemoParts = useMemo( () => {
		return _.get( demosPartsPerSlug, relatedDemoSite?.slug, [] );
	}, [ relatedDemoSite, demosPartsPerSlug ] );

	const initialSelectedDemoPart = useMemo( () => {
		const firstDemoPart = _.get( currentDemoParts, [ 0 ] );
		if ( ! initialDemoPart ) {
			return firstDemoPart;
		}

		const demoPart = currentDemoParts.find(
			( demoPart ) => demoPart?.uniqueId === initialDemoPart?.uniqueId
		);
		return demoPart ? demoPart : firstDemoPart;
	}, [ selectedDemoSlug, initialDemoPart ] );

	const [ selectedDemoPart, setInternalSelectedDemoPart ] = useState(
		initialSelectedDemoPart
	);

	const setSelectedDemoPart = useCallback(
		( newValue ) => {
			if ( initialDemoPart ) {
				setInitialDemoPart( null );
			}
			setInternalSelectedDemoPart( newValue );
		},
		[ setInternalSelectedDemoPart, initialDemoPart, setInitialDemoPart ]
	);

	useEffect( () => {
		if ( initialDemoPart ) {
			setSelectedDemoPart( initialDemoPart );
		}
	}, [ initialDemoPart ] );

	//when changing the selected demo site we reselect the correct demo part
	useEffect( () => {
		setSelectedDemoPart( initialSelectedDemoPart );
	}, [ selectedDemoSlug ] );

	const contextValue = useMemo( () => {
		return {
			currentDemoParts,
			demoPartsIsLoaded,
			selectedDemoPart,
			setSelectedDemoPart,
			relatedDemoParts,
		};
	}, [
		currentDemoParts,
		demoPartsIsLoaded,
		selectedDemoPart,
		setSelectedDemoPart,
		relatedDemoParts,
	] );
	return (
		<DemoPartsContext.Provider value={ contextValue }>
			{ children }
		</DemoPartsContext.Provider>
	);
} );

const useDemoPartsList = () => {
	return useContext( DemoPartsContext );
};

export { DemoPartsContextWrapper, useDemoPartsList };
