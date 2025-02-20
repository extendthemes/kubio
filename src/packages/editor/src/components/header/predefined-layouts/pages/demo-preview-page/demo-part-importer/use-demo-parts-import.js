import {
	createContext,
	memo,
	useCallback,
	useContext,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';
import { useDemoPartsList } from '../use-demo-parts-list';
import _ from 'lodash';
import { whatToImportValues, whereToApplyChangesValues } from '../../../config';

const defaultValue = {
	isImporting: false,
	importDemoPart: _.noop,
};

const DemoPartsImportContext = createContext( defaultValue );

const DemoPartsImportContextWrapper = memo( ( { children } ) => {
	const isImportingRef = useRef( false );

	const [ shouldConvertGlobalColors, setShouldConvertGlobalColors ] =
		useState( false );
	const { selectedDemoPart } = useDemoPartsList();
	const [ whatToImport, setWhatToImport ] = useState(
		whatToImportValues.content
	);
	const [ whereToApplyChanges, setWhereToApplyChanges ] = useState(
		whereToApplyChangesValues.onlyThisPage
	);
	const [ demoPartThatIsImporting, setDemoPartThatIsImporting ] = useState();

	const isImporting = isImportingRef.current;

	const setIsImporting = useCallback(
		( value ) => {
			isImportingRef.current = value;
		},
		[ isImportingRef ]
	);

	const importDemoPart = useCallback( () => {
		if ( isImporting ) {
			return;
		}

		setDemoPartThatIsImporting( selectedDemoPart );
	}, [ isImporting, setDemoPartThatIsImporting, selectedDemoPart ] );

	const contextValue = useMemo( () => {
		return {
			isImporting,
			setIsImporting,
			importDemoPart,
			demoPartThatIsImporting,
			setDemoPartThatIsImporting,
			whatToImport,
			setWhatToImport,
			whereToApplyChanges,
			setWhereToApplyChanges,
			shouldConvertGlobalColors,
			setShouldConvertGlobalColors,
		};
	}, [
		isImporting,
		setIsImporting,
		demoPartThatIsImporting,
		setDemoPartThatIsImporting,
		importDemoPart,
		whatToImport,
		setWhatToImport,
		whereToApplyChanges,
		setWhereToApplyChanges,
		shouldConvertGlobalColors,
		setShouldConvertGlobalColors,
	] );

	return (
		<DemoPartsImportContext.Provider value={ contextValue }>
			{ children }
		</DemoPartsImportContext.Provider>
	);
} );

const useDemoPartsImport = () => {
	return useContext( DemoPartsImportContext );
};

export { DemoPartsImportContextWrapper, useDemoPartsImport };
