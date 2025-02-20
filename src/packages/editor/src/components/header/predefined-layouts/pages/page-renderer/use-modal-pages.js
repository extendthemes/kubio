import {
	createContext,
	memo,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { useSelect } from '@wordpress/data';
import _ from 'lodash';

const defaultContextValue = {};

const ModalPagesContext = createContext( defaultContextValue );

const modalPagesValues = {
	starterSite: 'starterSite',
	pages: 'pages',
	sections: 'sections',
	favorites: 'favorites',
};

const modalPagesOptions = [
	{
		label: __( 'Starter sites', 'kubio' ),
		value: modalPagesValues.starterSite,
	},
	{
		label: __( 'Pages', 'kubio' ),
		value: modalPagesValues.pages,
	},
	{
		label: __( 'Sections', 'kubio' ),
		value: modalPagesValues.sections,
	},
	{
		label: __( 'Favorites', 'kubio' ),
		value: modalPagesValues.favorites,
	},
];

const ModalPagesContextWrapper = memo(
	( { onClose, children, initialParams } ) => {
		const activePageDefaultValue = _.get(
			initialParams,
			'page',
			modalPagesValues.starterSite
		);
		const [ activePage, setInternalActivePage ] = useState(
			activePageDefaultValue
		);
		const [ previousActivePage, setPreviousActivePage ] = useState(
			activePageDefaultValue
		);

		const setActivePage = useCallback(
			( newValue ) => {
				setPreviousActivePage( activePage );
				setInternalActivePage( newValue );
			},
			[ activePage ]
		);
		const [ showLoadingOverlay, setShowLoadingOverlay ] = useState( false );

		const { templateId, postId } = useSelect( ( select ) => {
			const { getPage = _.noop, getTemplateId = _.noop } =
				select( 'kubio/edit-site' ) || {};
			const page = getPage();
			const templateId = getTemplateId() || '';
			const postId = _.get( page, 'context.postId' );
			return {
				templateId,
				postId,
			};
		}, [] );

		//At the moment when the page changes the root component is remounted so the loading overlay is reset. But somtimes
		//the component is not rerendered. For those cases we check for changes in the templateid or post id and remove the overlay
		useEffect( () => {
			if ( showLoadingOverlay ) {
				setShowLoadingOverlay( false );
			}
		}, [ templateId, postId ] );

		const contextValue = useMemo( () => {
			return {
				activePage,
				setActivePage,
				onClose,
				showLoadingOverlay,
				setShowLoadingOverlay,
				initialParams,
				previousActivePage,
			};
		}, [
			activePage,
			setActivePage,
			onClose,
			showLoadingOverlay,
			setShowLoadingOverlay,
			initialParams,
			previousActivePage,
		] );

		return (
			<ModalPagesContext.Provider value={ contextValue }>
				{ children }
			</ModalPagesContext.Provider>
		);
	}
);

const useModalPages = () => {
	return useContext( ModalPagesContext );
};

export {
	ModalPagesContextWrapper,
	useModalPages,
	modalPagesValues,
	modalPagesOptions,
};
