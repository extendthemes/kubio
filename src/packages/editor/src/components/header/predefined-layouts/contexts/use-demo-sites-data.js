import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';
import _ from 'lodash';
import { getDemoList, getDemoParts } from '../utils';

const defaultContextValue = {
	selectedDemoSlug: null,
	onSelectDemo: _.noop,
	setSelectedDemoSlug: _.noop,
	currentDemoSite: null,
	selectedDemoPartId: null,
	setSelectedDemoPartId: _.noop,
};

const DemoSitesDataContext = createContext( defaultContextValue );

const DemoSitesDataContextWrapper = ( { children } ) => {
	const [ selectedDemoSlug, setSelectedDemoSlug ] = useState();
	const [ rawDemoList, setRawDemoList ] = useState( [] );
	const [ demosPartsPerSlug, setDemosPartsPerSlug ] = useState( {} );
	const [ demoPartsIsLoaded, setDemoPartsIsLoaded ] = useState( false );
	//this is useful for the page with the pages list. When you click a page the demo site preview page will be shown and the
	//page you clicked will be preselected
	const [ initialDemoPart, setInitialDemoPart ] = useState();
	const [ showDemoSiteImportPage, setShowDemoSiteImportPage ] =
		useState( false );

	useEffect( () => {
		async function loadRawDemoList() {
			const initialDemoList = await getDemoList();
			setRawDemoList( initialDemoList );
		}

		loadRawDemoList();
	}, [] );

	useEffect( () => {
		async function retrieveRemoteDemosParts() {
			const demoParts = await getDemoParts();
			setDemosPartsPerSlug( demoParts );
			setDemoPartsIsLoaded( true );
		}
		retrieveRemoteDemosParts();
	}, [] );

	const onSelectDemo = useCallback(
		( demoSlug, demoPart ) => {
			setInitialDemoPart( demoPart );
			setSelectedDemoSlug( demoSlug );
		},
		[ setSelectedDemoSlug, setInitialDemoPart ]
	);

	const currentDemoSite = useMemo( () => {
		return rawDemoList.find( ( demo ) => {
			return demo.slug === selectedDemoSlug;
		} );
	}, [ selectedDemoSlug, rawDemoList ] );

	const contextValue = useMemo( () => {
		return {
			rawDemoList,
			selectedDemoSlug,
			onSelectDemo,
			setSelectedDemoSlug,
			currentDemoSite,
			initialDemoPart,
			setInitialDemoPart,
			demosPartsPerSlug,
			demoPartsIsLoaded,
			showDemoSiteImportPage,
			setShowDemoSiteImportPage,
		};
	}, [
		rawDemoList,
		selectedDemoSlug,
		onSelectDemo,
		setSelectedDemoSlug,
		currentDemoSite,
		initialDemoPart,
		setInitialDemoPart,
		demosPartsPerSlug,
		demoPartsIsLoaded,
		showDemoSiteImportPage,
		setShowDemoSiteImportPage,
	] );

	return (
		<DemoSitesDataContext.Provider value={ contextValue }>
			{ children }
		</DemoSitesDataContext.Provider>
	);
};

const useDemoSitesData = () => {
	return useContext( DemoSitesDataContext );
};

export { DemoSitesDataContextWrapper, useDemoSitesData };
