import { useActiveMedia, useKubioBlockContext } from '@kubio/core';
import { compose, createHigherOrderComponent } from '@wordpress/compose';
import { useEffect, useState, memo } from '@wordpress/element';
import { addFilter } from '@wordpress/hooks';
import isEqual from 'react-fast-compare';
import useGlobalDataStyle from '../use-global-data-style';
import { getInheritableStyle } from '../use-inherited-data';
import {
	KubioGlobalDataContextProvider,
	useKubioGlobalDataContext,
} from './global-data-context';
import { KubioGlobalStyleContext } from './global-style-context';
import {
	KubioInheritedStyleContext,
	useKubioInheritedStyleContext,
} from './inherited-style-context';

const BlockListBlockGlobalStyleWithContext = ( { children } ) => {
	const globalData = useGlobalDataStyle();

	return (
		<KubioGlobalStyleContext.Provider value={ globalData }>
			{ children }
		</KubioGlobalStyleContext.Provider>
	);
};
const BlockListBlockGlobalStyle = createHigherOrderComponent(
	( BlockListBlock ) => {
		// only the top level blocks read the global data: read in every block, each global data change rendered all
		// the blocks of the page again
		const TopLevelBlock = ( props ) => {
			const { global } = useKubioGlobalDataContext() || {};

			if ( global ) {
				return (
					<BlockListBlockGlobalStyleWithContext>
						<BlockListBlock { ...props } />
					</BlockListBlockGlobalStyleWithContext>
				);
			}
			return <BlockListBlock { ...props } />;
		};

		return ( props ) => {
			if ( ! props.rootClientId ) {
				return <TopLevelBlock { ...props } />;
			}
			return <BlockListBlock { ...props } />;
		};
	},
	'BlockListBlockGlobalStyle'
);

const BlockListBlockInheritedStyle = compose( [
	memo,
	createHigherOrderComponent( ( BlockListBlock ) => {
		return ( props ) => {
			const { dataHelper } = useKubioBlockContext();
			const activeMedia = useActiveMedia();
			const getStyle = () =>
				dataHelper
					? getInheritableStyle( dataHelper, { media: activeMedia } )
					: {};
			// the style of the first render: set later, in the effect, every block rendered twice when it was added
			const [ style, setStyle ] = useState( getStyle );

			useEffect( () => {
				const nextStyle = getStyle();

				setStyle( ( currentStyle ) => {
					if ( ! isEqual( nextStyle, currentStyle ) ) {
						return nextStyle;
					}

					return currentStyle;
				} );
			}, [ props.attributes?.kubio?.style, activeMedia ] );

			const inheritedStyle = useKubioInheritedStyleContext( {
				style,
			} );

			return (
				<KubioInheritedStyleContext.Provider value={ inheritedStyle }>
					<BlockListBlock { ...props } />
				</KubioInheritedStyleContext.Provider>
			);
		};
	}, 'BlockListBlockInheritedStyle' ),
] );

const BlockListKubioGlobalDataContextProvider = createHigherOrderComponent(
	( BlockListBlock ) => {
		return ( props ) => {
			const wrap = ! window.isKubioBlockEditor && ! props.rootClientId;
			return ! wrap ? (
				<BlockListBlock { ...props } />
			) : (
				<KubioGlobalDataContextProvider>
					<BlockListBlock { ...props } />
				</KubioGlobalDataContextProvider>
			);
		};
	},
	'BlockListKubioGlobalDataContextProvider'
);

addFilter(
	'editor.BlockListBlock',
	'kubio/BlockListBlockInheritedStyle',
	BlockListBlockInheritedStyle,
	4
);

addFilter(
	'editor.BlockListBlock',
	'kubio.BlockListBlockGlobalStyle',
	BlockListBlockGlobalStyle
);

addFilter(
	'editor.BlockListBlock',
	'kubio/BlockListKubioGlobalDataContextProvider',
	BlockListKubioGlobalDataContextProvider
);
