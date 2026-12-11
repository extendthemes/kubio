import { INNER_HEADERS_CATEGORY } from '@kubio/constants';
import {
	ALL_TAG,
	getKubioThemeSupport,
	isPatternAvailableInCurrentTheme,
	usesSnippetRemoteLabel,
	uniqueNavigationPatterns,
	transformTemplateToBlock,
} from '@kubio/utils';
import { cloneBlock } from '@wordpress/blocks';
import { useSelect } from '@wordpress/data';
import {
	createContext,
	memo,
	useCallback,
	useContext,
	useMemo,
} from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import _, { find, map } from 'lodash';
import { useFilterListByFavorites } from '../../contexts';
import { FilteredListDataContext } from '../../contexts/use-filtered-list';
import { useModalPages } from '../../pages';

// Swap navigation lists navigations, not header designs: one category of its own ( Horea, 2 December 2026: on an inner
// page the navigations were listed as "Inner Headers", the category of the designs they are taken from — the
// navigations alone are inner headers in the library —, each card "Inner Headers #N" )
const NAVIGATIONS_CATEGORY = 'kubio-header/navigation';

const SectionPageContext = createContext( {} );
function encodeSVG( data ) {
	data = data.replace( /"/g, `'` );
	data = data.replace( />\s{1,}</g, `><` );
	data = data.replace( /\s{2,}/g, ` ` );

	// Using encodeURIComponent() as replacement function
	// allows to keep result code readable
	return data.replace( /[\r\n%#()<>?[\\\]^`{|}]/g, encodeURIComponent );
}

const SectionsPageWrapper = memo(
	( { children, filterByPublicTag = true, activeTag, setActiveTag } ) => {
		const [ availableSectionPatterns, allCategories ] =
			useGutentagSectionState( _.noop, 'content' );
		const [ availableHeaderPatterns ] = useGutentagSectionState(
			_.noop,
			'header'
		);
		const [ availableFooterPatterns ] = useGutentagSectionState(
			_.noop,
			'footer'
		);
		const { favoritesDataByType } = useFilterListByFavorites();
		const { initialParams, activePage } = useModalPages();

		const filterByInternalTag = _.get( initialParams, [
			'sections',
			'internalTag',
		] );
		// Swap navigation: the navigations the header designs hold, each once
		const navigationsOnly = !! _.get( initialParams, [
			activePage,
			'navigationsOnly',
		] );

		const { isFrontPage, postId, isEditingTemplatePart } = useSelect(
			( select ) => {
				const {
					getIsFrontPage = _.noop,
					getEditedPostType,
					getEditedPostId,
				} = select( 'kubio/edit-site' ) || {};

				// const { getCurrentPostId, getCurrentPostType } =
				// 	select( 'core/editor' );
				const editedPostType = getEditedPostType();
				return {
					isFrontPage: getIsFrontPage(),
					postType: editedPostType,
					postId: getEditedPostId(),
					isEditingTemplate: editedPostType === 'wp_template',
					isEditingTemplatePart:
						editedPostType === 'wp_template_part',
				};
			},
			[]
		);

		let categoryType = 'kubio-content';
		if ( isEditingTemplatePart ) {
			if ( postId?.includes?.( 'header' ) ) {
				categoryType = 'kubio-header';
			} else {
				categoryType = 'kubio-footer';
			}
		} else {
			categoryType = _.get(
				initialParams,
				[ activePage, 'categoryType' ],
				'kubio-content'
			);
		}

		const mergedRawPatterns = useMemo( () => {
			return availableHeaderPatterns.concat(
				availableSectionPatterns,
				availableFooterPatterns
			);
		}, [
			availableHeaderPatterns,
			availableSectionPatterns,
			availableFooterPatterns,
		] );
		const availablePatterns = useMemo( () => {
			const patterns = mergedRawPatterns
				.filter( ( pattern ) => {
					if ( ! categoryType ) {
						return true;
					}

					const sectionCategory = _.get( pattern, 'categories.0' );
					const sectionCategoryType =
						sectionCategory.split( '/' )[ 0 ];

					//don't show inner headers on the front page ( a header template part edited on its own offers both:
					// the page context can still be the front page there, and one part can serve both kinds of pages )
					// ( a navigation swapped takes them too: only the navigation is used, as Adi's panel does )
					if (
						isFrontPage &&
						! isEditingTemplatePart &&
						! navigationsOnly &&
						sectionCategory === INNER_HEADERS_CATEGORY
					) {
						return false;
					}
					//You can say you only want header, or only content, etc...
					return sectionCategoryType === categoryType;
				} )
				//filter by internal tag
				.filter( ( pattern ) => {
					//You can specify you want only AI ready sections for example
					if ( filterByInternalTag ) {
						const patternInternalTags = pattern?.internalTags || [];
						if (
							! patternInternalTags.includes(
								filterByInternalTag
							)
						) {
							return false;
						}
					}

					if ( ! isPatternAvailableInCurrentTheme( pattern ) ) {
						return false;
					}

					return true;
				} );

			return navigationsOnly
				? uniqueNavigationPatterns( patterns )
				: patterns;
		}, [
			mergedRawPatterns,
			categoryType,
			isFrontPage,
			isEditingTemplatePart,
			filterByInternalTag,
			navigationsOnly,
		] );

		/**
		 * When the page tab is inside the favorites page we will only show the items that are on the favorite list
		 */
		const filteredSectionsByFavorites = useMemo( () => {
			//is null when there is not a provider with favorites data
			if ( favoritesDataByType === null ) {
				return availablePatterns;
			}
			if ( _.isEmpty( favoritesDataByType ) ) {
				return [];
			}
			return availablePatterns.filter( ( pattern ) => {
				return !! _.get( favoritesDataByType, [
					'section',
					pattern?.name,
				] );
			} );
		}, [ availablePatterns, favoritesDataByType ] );

		// the theme's kubio_snippet_remote_label: true, or the categories ( and / or 'navigation' ) whose cards show the
		// section's own title
		const snippetRemoteLabel = useSelect(
			( select ) => getKubioThemeSupport( select, 'snippetRemoteLabel' ),
			[]
		);

		const formattedPatterns = useMemo( () => {
			const patternCountByCategory = {};
			return (
				filteredSectionsByFavorites
					.map( ( pattern ) => {
						let screenshot = pattern.screenshot;

						if ( ! screenshot && pattern.isCustomSection ) {
							screenshot = getCustomScreenshot( pattern.title );
						}

						const categoryLabelRoot = navigationsOnly
							? __( 'Navigation', 'kubio' )
							: find( allCategories, {
									name: _.get( pattern, 'categories.0' ),
							  } )?.label;

						if (
							! _.get( patternCountByCategory, categoryLabelRoot )
						) {
							patternCountByCategory[ categoryLabelRoot ] = 1;
						} else {
							patternCountByCategory[ categoryLabelRoot ]++;
						}

						const categoryLabelWithIndex = usesSnippetRemoteLabel(
							snippetRemoteLabel,
							_.get( pattern, 'categories.0' ),
							{ navigationsOnly }
						)
							? pattern.title
							: `${ categoryLabelRoot } #${ patternCountByCategory[ categoryLabelRoot ] }`;

						return copyPattern( pattern, {
							label: pattern.title,
							categoryLabelWithIndex,
							screenshot,
							// the sidebar's categories are counted and filtered by the items' own
							...( navigationsOnly
								? { categories: [ NAVIGATIONS_CATEGORY ] }
								: {} ),
						} );
					} )

					//filter by public tag here to keep the original preset name
					.filter( ( pattern ) => {
						const patternTags = pattern?.publicTags || [];
						if (
							filterByPublicTag &&
							activeTag !== ALL_TAG &&
							! patternTags.includes( activeTag )
						) {
							return false;
						}
						return true;
					} )
					.sort( ( p1, p2 ) => {
						// adding zero to booleans converts them to number
						return 0 + p1.isProPattern - p2.isProPattern;
					} )
			);
		}, [
			allCategories,
			filteredSectionsByFavorites,
			activeTag,
			filterByPublicTag,
			snippetRemoteLabel,
			navigationsOnly,
		] );

		const formattedCategories = useMemo( () => {
			if ( navigationsOnly ) {
				return [
					{
						label: __( 'Navigation', 'kubio' ),
						value: NAVIGATIONS_CATEGORY,
					},
				];
			}
			return allCategories.map( ( { name, label } ) => {
				return {
					label,
					value: name,
				};
			} );
		}, [ allCategories, navigationsOnly ] );

		const filterFunction = useCallback( ( list, searchString ) => {
			const getNormalizedLabel = ( label ) => {
				return label?.toLowerCase().replace( '#', '' );
			};
			const searchLower = getNormalizedLabel( searchString );

			return list.filter( ( { label, categoryLabelWithIndex } ) => {
				return (
					getNormalizedLabel( label )?.includes?.( searchLower ) ||
					getNormalizedLabel( categoryLabelWithIndex )?.includes?.(
						searchLower
					)
				);
			} );
		}, [] );

		const filteredListContextValue = useMemo( () => {
			return {
				list: formattedPatterns,
				//list: [],
				categories: formattedCategories,
				filterFunction,
			};
		}, [ formattedPatterns, formattedCategories, filterFunction ] );

		const sectionPageContextValue = useMemo( () => {
			return {
				activeTag,
				setActiveTag,
			};
		}, [ activeTag, setActiveTag ] );
		return (
			<SectionPageContext.Provider value={ sectionPageContextValue }>
				<FilteredListDataContext.Provider
					value={ filteredListContextValue }
				>
					{ children }
				</FilteredListDataContext.Provider>
			</SectionPageContext.Provider>
		);
	}
);

/**
 * Copies a pattern with extra properties. The pattern content is lazy ( built on first read ) and spreading the
 * pattern would build it for every pattern in the list, so the property descriptors are copied instead.
 *
 * @param {Object} pattern
 * @param {Object} extra
 * @return {Object} The pattern copy.
 */
function copyPattern( pattern, extra ) {
	return Object.assign(
		Object.defineProperties(
			{},
			Object.getOwnPropertyDescriptors( pattern )
		),
		extra
	);
}

//This is copy pasta from use-pattern-state because I can't import it. It will cause a circular dependency if i did.
//The code is modified a little to also order by category;
const useGutentagSectionState = ( onInsert, area = 'content' ) => {
	// modified default usePatternsState to load patterns depending on the area
	const { patternCategories, patterns } = useSelect(
		( select ) => {
			const { getSettings } = select( 'core/block-editor' );

			return {
				patterns: getSettings().__experimentalBlockPatterns.filter(
					( pattern ) =>
						pattern.isGutentagPattern &&
						pattern.name.indexOf( `kubio-${ area }` ) === 0
				),
				patternCategories:
					getSettings().__experimentalBlockPatternCategories,
			};
		},
		[ area ]
	);

	const orderedBlockPatterns = useMemo( () => {
		const categoriesIndexByName = {};
		patternCategories.forEach( ( { name }, index ) => {
			return ( categoriesIndexByName[ name ] = index );
		} );

		const patternsWithCategoryIndex = patterns.map( ( pattern, index ) => {
			const category = _.get( pattern, 'categories[0]' );
			const categoryIndex = categoriesIndexByName[ category ];

			return copyPattern( pattern, {
				arrayIndex: index,
				categoryIndex,
			} );
		} );
		return _.orderBy(
			patternsWithCategoryIndex,
			[ 'categoryIndex', 'arrayIndex' ],
			[ 'asc', 'asc' ]
		);
	}, [ patterns, patternCategories ] );

	const onClickPattern = useCallback( ( pattern, blocks ) => {
		const patternContent = pattern.isGutentagPattern
			? transformTemplateToBlock( blocks )
			: map( blocks, ( block ) => cloneBlock( block ) );

		onInsert( patternContent, pattern );
	}, [] );

	return [ orderedBlockPatterns, patternCategories, onClickPattern ];
};

function getCustomScreenshot( title ) {
	return (
		'data:image/svg+xml,' +
		encodeSVG(
			`` +
				`<svg background='#fff' xmlns='http://www.w3.org/2000/svg' width='400'  height='250'>` +
				`	<rect x='0' y='0' width='400' height='250' fill='white'></rect>` +
				`	<text x='50%' y="50%" fill='#a6adb5' dominant-baseline='middle' font-family='Open Sans, Arial, Helvetica, sans-serif' text-anchor='middle'>` +
				`		${ title }` +
				`	</text>` +
				`</svg>`
		)
	);
}

const useSectionPageContext = () => {
	return useContext( SectionPageContext );
};

export { SectionsPageWrapper, useSectionPageContext };
