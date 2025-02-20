import {
	OwnerDocumentContext,
	reactRender,
	useActiveMedia,
	useOwnerDocumentContext,
} from '@kubio/core';
import { styleManagerInstance } from '@kubio/style-manager';
// Initialize the global style without any need for a component
import { createHigherOrderComponent } from '@wordpress/compose';
import { useRegistry } from '@wordpress/data';
import { useEffect } from '@wordpress/element';
import { addFilter } from '@wordpress/hooks';
import {
	KubioGlobalDataContextProvider,
	useKubioGlobalDataContext,
} from './index';
import useGlobalAdditionalCSS from './use-global-additional-css';
import useGlobalDataColors from './use-global-data-colors';
import useGlobalDataFonts from './use-global-data-fonts';
import useGlobalDataStyle from './use-global-data-style';

const GlobalStyleInitializer_ = ( { ownerDocument } ) => {
	const globalData = useKubioGlobalDataContext();
	const { initStyle, renderStyle } = useGlobalDataStyle( ownerDocument );
	const { initColors, renderColors } = useGlobalDataColors( ownerDocument );
	const { initFonts, renderFonts } = useGlobalDataFonts( ownerDocument );
	const { initAdditionalCSS, renderAdditionalCSS } =
		useGlobalAdditionalCSS( ownerDocument );
	const media = useActiveMedia();

	// set style manager media
	useEffect( () => {
		if ( top.isKubioBlockEditor && top.document === ownerDocument ) {
			return;
		}

		styleManagerInstance( ownerDocument )?.setActiveMedia( media );
	}, [ media, ownerDocument ] );

	useEffect( () => {
		if ( top.isKubioBlockEditor && ownerDocument === top.document ) {
			return;
		}

		renderColors( ownerDocument );
		initFonts();
		renderStyle( ownerDocument );
		renderAdditionalCSS();
	}, [
		ownerDocument,
		renderColors,
		initFonts,
		renderStyle,
		renderAdditionalCSS,
	] );

	useEffect( () => {
		if ( ! window.isKubioBlockEditor ) {
			renderColors();
			renderFonts();
			renderAdditionalCSS();
		}
	}, [ globalData, renderAdditionalCSS, renderColors, renderFonts ] );

	useEffect( () => {
		if ( ! window.isKubioBlockEditor ) {
			initStyle(); // Calls the renderStyle so it's handled by the renderStyle in kubio editor
			initColors(); // calls the renderColors so it's handled by the renderColors in the kubio editor
			initFonts();
			initAdditionalCSS(); // calls the renderAdditionalCSS so it's handled by the renderAdditionalCSS in the kubio editor
		}
	}, [ initAdditionalCSS, initColors, initFonts, initStyle ] );
	return <></>;
};

const initializedDocs = new Set();

const mountGlobalStyle = ( ownerDocument, parentGlobalData ) => {
	const container = ownerDocument.createElement( 'div' );

	reactRender(
		<OwnerDocumentContext.Provider value={ { ownerDocument } }>
			<KubioGlobalDataContextProvider
				context={
					parentGlobalData?.isIsolated
						? parentGlobalData.global
						: null
				}
			>
				<GlobalStyleInitializer_ ownerDocument={ ownerDocument } />
			</KubioGlobalDataContextProvider>
		</OwnerDocumentContext.Provider>,
		container
	);
};

const GlobalStyleInitializer = () => {
	const registry = useRegistry();
	const { ownerDocument } = useOwnerDocumentContext();
	const parentGlobalData = useKubioGlobalDataContext();

	useEffect( () => {
		if ( ! ownerDocument ) {
			return;
		}

		if ( initializedDocs.has( ownerDocument ) ) {
			return;
		}

		const unsubscribe = registry.subscribe( () => {
			unsubscribe();

			if ( initializedDocs.has( ownerDocument ) ) {
				return;
			}

			initializedDocs.add( ownerDocument );
			mountGlobalStyle( ownerDocument, parentGlobalData );
			if ( ownerDocument?.defaultView ) {
				ownerDocument.defaultView.addEventListener(
					'beforeunload',
					() => {
						initializedDocs.delete( ownerDocument );
					}
				);
			}
		} );

		return () => {
			unsubscribe();
		};
	}, [ ownerDocument, parentGlobalData, registry ] );

	return <></>;
};

const KubioGlobalStyleInitialize = createHigherOrderComponent(
	( BlockListBlock ) => {
		return ( props ) => {
			return (
				<>
					<GlobalStyleInitializer />
					<BlockListBlock { ...props } />
				</>
			);
		};
	},
	'KubioGlobalStyleInitialize'
);

addFilter(
	'editor.BlockListBlock',
	'kubio/style/global-style',
	KubioGlobalStyleInitialize,
	1
);
