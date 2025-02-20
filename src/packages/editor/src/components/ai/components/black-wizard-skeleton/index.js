import { useSelect } from '@wordpress/data';
import { STORE_KEY } from '@kubio/constants';
import {
	createPortal,
	useLayoutEffect,
	useMemo,
	useState,
	useCallback,
	memo,
	createContext,
	useContext,
} from '@wordpress/element';
import { createSlotFill } from '@wordpress/components';
import classnames from 'classnames';

const BlackWizardContext = createContext( {} );
const BlackWizardSidebarSlotFill = createSlotFill( 'BlackWizardSidebar' );

const BlackWizardSkeleton = ( { children } ) => {
	const [ showBlackWizard, setLocalShowBlackWizard ] = useState( false );
	const [ overlayClicked, setOverlayClicked ] = useState( false );
	const [ showSidebar, setShowSidebar ] = useState( true );

	const onHideSidebar = () => {
		setShowBlackWizard( false );
	};

	const setShowBlackWizard = useCallback( ( newValue ) => {
		setLocalShowBlackWizard( newValue );
		if ( ! newValue ) {
			setShowSidebar( true );
		}
	}, [] );

	const overlayParent = useMemo( () => {
		return (
			showBlackWizard &&
			document
				.querySelector( '.kubio-iframe' )
				?.contentDocument?.body?.querySelector?.(
					'.block-editor-writing-flow > .edit-site-block-editor__block-list'
				)
		);
	}, [ showBlackWizard ] );

	const blackWizardContextValue = useMemo( () => {
		return {
			showBlackWizard,
			setShowBlackWizard,
			overlayClicked,
			setOverlayClicked,
			showSidebar,
			setShowSidebar,
		};
	}, [
		showBlackWizard,
		setShowBlackWizard,
		overlayClicked,
		setOverlayClicked,
		showSidebar,
		setShowSidebar,
	] );

	return (
		<BlackWizardContext.Provider value={ blackWizardContextValue }>
			<div
				className={ classnames(
					'kubio-editor-ai-post-generate-interface',
					{
						'kubio-editor-ai-post-generate-interface--show-wizard':
							showBlackWizard && showSidebar,
						'kubio-editor-ai-post-generate-interface--hide-sidebar':
							! showSidebar,
					}
				) }
			>
				<Sidebar showBlackWizard={ showBlackWizard } />

				<div className="kubio-editor-ai-post-generate-interface__content position-relative">
					{ children }
					{ showBlackWizard &&
						overlayParent &&
						createPortal(
							// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
							<div
								className="kubio-editor-ai-post-generate-interface__content__overlay"
								onClick={ () => setOverlayClicked( true ) }
							></div>,
							overlayParent
						) }
				</div>
			</div>
		</BlackWizardContext.Provider>
	);
};

const Sidebar = ( { showBlackWizard } ) => {
	return (
		<div className="kubio-editor-ai-post-generate-interface__sidebar">
			{ showBlackWizard && <BlackWizardSidebarSlotFill.Slot /> }
		</div>
	);
};

const useBlackWizardContext = () => {
	return useContext( BlackWizardContext );
};

export {
	BlackWizardSkeleton,
	BlackWizardSidebarSlotFill,
	useBlackWizardContext,
};
