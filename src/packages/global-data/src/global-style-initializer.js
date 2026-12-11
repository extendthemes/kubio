import { STORE_KEY } from '@kubio/constants';
import { isKubioEditor, reactRender, useActiveMedia } from '@kubio/core';
import { useBlocksOwnerDocument } from '@kubio/editor-data';
import { renderGlobalStyle, styleManagerInstance } from '@kubio/style-manager';
import { useStyleOverride } from '@wordpress/block-editor';
import { useRegistry, useSelect } from '@wordpress/data';
import domReady from '@wordpress/dom-ready';
import {
	memo,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';
import { addAction, applyFilters, removeAction } from '@wordpress/hooks';
import { isEmpty } from 'lodash';
import { StyleEditorIframesContextProvider } from './editors-iframes';
import { getColorsCSS } from './global-style-render';
import useGlobalAdditionalCSS from './use-global-additional-css';
import useGlobalDataColors from './use-global-data-colors';
import useGlobalDataFonts from './use-global-data-fonts';
import useGlobalDataStyle from './use-global-data-style';
import { KubioGlobalDataContextProvider } from './with-global-style/global-data-context';

// the default editor: each global css is a style override of the block editor
const useRenderGlobals = ( { id, data, isAsset = false } ) => {
	useStyleOverride( {
		id,
		// we don't want to add the styles in the kubio editor because they are already added in the main window
		css: isKubioEditor() ? null : data,
	} );

	return useMemo( () => ( { id, data, isAsset } ), [ id, data, isAsset ] );
};

/**
 * The kubio editor: all the global css in the editor settings ( the canvas and the preview iframes take their styles
 * from there ), in one update. Each global used to update the settings on its own, from the settings of its render: in the
 * same commit they overwrote each other and every settings change ran them again ( ~150 settings changes on the
 * editor load, each one rendering all the blocks again ).
 *
 * They go in the Kubio editor's own settings ( kubio/edit-site ), the ones its BlockEditorProvider gives the block
 * editor: written straight in the block editor settings, each push of the editor settings ( ~15 on the load: patterns,
 * block presets, the global styles output ) dropped them and this put them back, two CSS changes in the canvas that
 * rendered every block twice ( ~30k component renders each time on a 350 blocks page ).
 *
 * @param {Array<{id: string, data: string, isAsset: boolean}>} entries the global styles
 */
const useGlobalsInSettings = ( entries ) => {
	const registry = useRegistry();
	const styles = useSelect(
		( select ) =>
			isKubioEditor()
				? select( STORE_KEY )?.getSettings?.()?.styles
				: undefined,
		[]
	);

	useEffect( () => {
		if ( ! isKubioEditor() ) {
			return;
		}

		// the current styles, not the ones of the render ( another update may have come in between )
		const kubioSettings = registry.select( STORE_KEY )?.getSettings?.();
		if ( ! kubioSettings ) {
			return;
		}
		const currentStyles = kubioSettings.styles || [];
		const nextStyles = [ ...currentStyles ];
		let changed = false;

		entries.forEach( ( { id, data, isAsset } ) => {
			const index = nextStyles.findIndex(
				( style ) => style.__kubioGlobalStyleId === id
			);

			if ( index !== -1 ) {
				const oldData = isAsset
					? nextStyles[ index ].assets
					: nextStyles[ index ].css;

				if ( oldData === data ) {
					return;
				}
			}

			const nextItem = {
				css: isAsset ? undefined : data,
				assets: isAsset ? data : undefined,
				__kubioGlobalStyleId: id,
				__unstableType: isAsset ? 'svgs' : 'presets',
				isGlobalStyles: true,
			};

			if ( index !== -1 ) {
				nextStyles[ index ] = nextItem;
			} else {
				nextStyles.push( nextItem );
			}
			changed = true;
		} );

		if ( changed ) {
			registry
				.dispatch( STORE_KEY )
				.updateSettings( { styles: nextStyles } );
		}
	}, [ registry, styles, entries ] );
};

const normalizeFontVariants = ( variants ) => {
	if ( isEmpty( variants ) ) {
		return [ '400' ];
	}
	return variants.map( ( variant ) => {
		if ( variant === 'regular' ) {
			return '400';
		}
		if ( variant === 'italic' ) {
			return '400italic';
		}
		return variant;
	} );
};

const useColors = () => {
	const { getPalette, getPaletteVariants, getBackgrounds } =
		useGlobalDataColors();

	const palette = getPalette();
	const variants = getPaletteVariants();
	const backgrounds = getBackgrounds();

	const colorsCss = useMemo( () => {
		return getColorsCSS( {
			colorPalette: palette,
			colorVariants: variants,
			backgrounds,
		} );
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [
		palette,
		variants,
		backgrounds?.surface,
		backgrounds?.surfaceSubtle,
	] );

	// the kubio editor's own window: its colors are the ones PHP printed when the page loaded ( kubio-editor's inline
	// style ), a color scheme picked in the editor ( Quick styles ) did not reach them; the swatches, the gradient
	// thumbnails and the color indicators out of the canvas read them ( the canvas gets them from the settings )
	useEffect( () => {
		if ( ! isKubioEditor() ) {
			return;
		}

		const id = 'kubio-global-colors-editor-window';
		let styleElement = window.document.getElementById( id );
		if ( ! styleElement ) {
			styleElement = window.document.createElement( 'style' );
			styleElement.id = id;
			window.document.head.appendChild( styleElement );
		}
		styleElement.textContent = colorsCss;
	}, [ colorsCss ] );

	return useRenderGlobals( {
		id: 'kubio-global-colors',
		data: colorsCss,
	} );
};

const useGoogleFonts = () => {
	const { onFontsLoaded, getGoogleFonts } = useGlobalDataFonts();

	useEffect( () => {
		addAction(
			'kubio.google-fonts.load',
			'kubio.google-fonts.load',
			onFontsLoaded
		);

		return () => {
			removeAction(
				'kubio.google-fonts.load',
				'kubio.google-fonts.load'
			);
		};
	}, [ onFontsLoaded ] );

	const fonts = getGoogleFonts();

	const fontsCSS = useMemo( () => {
		if ( ! fonts || fonts.length === 0 ) {
			return '';
		}

		const fontsBaseURL = 'https://fonts.googleapis.com/css?family=';

		const fontsURLS = fonts.map( ( { family, variants } ) => {
			const normalized = normalizeFontVariants( variants );
			return (
				fontsBaseURL +
				encodeURIComponent(
					`${ family }:${ normalized.join( ',' ) }`
				) +
				'&display=swap'
			);
		} );

		return fontsURLS
			.map( ( url ) => `@import url('${ url }');` )
			.join( '\n' );
	}, [ fonts ] );

	return useRenderGlobals( {
		id: 'kubio-global-google-fonts',
		data: fontsCSS,
	} );
};

const useGlobalStyle = () => {
	const { globalStyle } = useGlobalDataStyle();
	const [ globalStyleCSS, setGlobalStyleCSS ] = useState( '' );
	const renderedKey = useRef( null );

	useEffect( () => {
		const vSpaceByMedia = globalStyle.getPropByMedia( 'vSpace' );
		const hSpaceByMedia = globalStyle.getPropByMedia( 'hSpace' );

		// the global style helper is a new object each time the global data loads or changes, mostly with the same
		// data: render only when the data changed ( a render takes ~35ms, it ran 7 times on the editor load, 6 the same )
		const key = JSON.stringify( [
			globalStyle.sharedData,
			vSpaceByMedia,
			hSpaceByMedia,
		] );
		if ( key === renderedKey.current ) {
			return;
		}
		renderedKey.current = key;

		// in the styles worker; an older answer can not land after a newer one, the worker answers in order
		renderGlobalStyle(
			{ ...globalStyle.sharedData },
			{ vSpaceByMedia, hSpaceByMedia },
			setGlobalStyleCSS
		);
	}, [ globalStyle ] );

	return useRenderGlobals( {
		id: 'kubio-global-style',
		data: globalStyleCSS,
	} );
};

const useAdditionalCSS = () => {
	const { additionalCSS } = useGlobalAdditionalCSS();

	return useRenderGlobals( {
		id: 'kubio-global-additional-css',
		data: additionalCSS,
	} );
};

const useUpdateMainStyleManagerActiveMedia = () => {
	const media = useActiveMedia();
	const ownerDocument = useBlocksOwnerDocument();
	useLayoutEffect( () => {
		if ( isKubioEditor() && top.document === ownerDocument ) {
			return;
		}

		ownerDocument.defaultView.requestAnimationFrame( () => {
			styleManagerInstance( ownerDocument )?.setActiveMedia( media );
		} );
	}, [ media, ownerDocument ] );
};

const GlobalStyleInitializer = memo( () => {
	const colors = useColors();
	const googleFonts = useGoogleFonts();
	const globalStyle = useGlobalStyle();
	const additionalCSS = useAdditionalCSS();
	useUpdateMainStyleManagerActiveMedia();

	const globals = useMemo(
		() => [ colors, googleFonts, globalStyle, additionalCSS ],
		[ colors, googleFonts, globalStyle, additionalCSS ]
	);
	useGlobalsInSettings( globals );

	return null;
} );

const Styler = () => {
	// components that load more global assets in the editors ( e.g. PRO's Adobe Fonts loader ), rendered inside the
	// same contexts as the global style
	const loaders = useMemo(
		() => applyFilters( 'kubio.globalStyleInitializer.loaders', [] ),
		[]
	);

	return (
		<StyleEditorIframesContextProvider>
			<KubioGlobalDataContextProvider>
				<GlobalStyleInitializer />
				{ loaders.map( ( { name, Component } ) => (
					<Component key={ name } />
				) ) }
			</KubioGlobalDataContextProvider>
		</StyleEditorIframesContextProvider>
	);
};

domReady( () => {
	const node = document.createElement( 'div' );
	node.id = 'kubio-global-style-initializer';
	document.body.appendChild( node );

	reactRender( <Styler />, node );
} );
