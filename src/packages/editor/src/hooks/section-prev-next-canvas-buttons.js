import { getNamesOfBlocks } from '@kubio/block-library';
import {
	EMPTY_ARRAY,
	EMPTY_OBJECT,
	SESSION_STORE_KEY,
	STORE_KEY,
} from '@kubio/constants';
import {
	getPatternNavigationKey,
	isNavigationSwapSupported,
	isPatternAvailableInCurrentTheme,
	refreshBlockStyleRefs,
	transformTemplateToBlock,
	uniqueNavigationPatterns,
} from '@kubio/utils';
import {
	select as globalSelect,
	useRegistry,
	useSelect,
} from '@wordpress/data';
import { useCallback, useMemo } from '@wordpress/element';
import { get } from 'lodash';
import stringSimilarity from 'string-similarity-js';
import { muteTransitionsWhileStyling } from './mute-transitions-while-styling';

const similarityMap = {
	'hero-accent': [ 'accent', 'overlap' ],
	features: [ 'service', 'project', 'features' ],
	portfolio: [ 'portfolio', 'project' ],
	counters: [ 'number' ],
	cta: [ 'calltoaction', 'call-to-action', 'cta' ],
};

const areCategoriesSimilar = ( possibleCategory, storeCategory ) => {
	if ( possibleCategory.includes( storeCategory ) ) {
		return true;
	}

	if ( stringSimilarity( possibleCategory, storeCategory ) > 0.8 ) {
		return true;
	}

	const similarCats = similarityMap[ storeCategory ] || [];

	for ( const cat of similarCats ) {
		if ( stringSimilarity( possibleCategory, cat ) > 0.8 ) {
			return true;
		}
	}

	return false;
};

let sectionCategories = null;

// a category's name as compared: only letters, digits and dashes, lower case ( "f.a.q." → "faq" )
const toLocalCategoryName = ( name ) =>
	( name || '' ).replace( /[^a-zA-Z0-9-]/g, '' ).toLowerCase();

const { HERO, SECTION } = getNamesOfBlocks();

const guessSectionCategory = ( blockAttributes, area ) => {
	if ( area === 'footer' ) {
		return 'kubio-footer/footers';
	}

	if ( area === 'front-header' ) {
		return 'kubio-header/headers';
	}

	if ( area === 'inner-header' ) {
		return 'kubio-header/inner-headers';
	}

	if ( ! sectionCategories ) {
		const kubioCats =
			globalSelect( 'core/block-editor' )
				.getSettings()
				.__experimentalBlockPatternCategories?.filter( ( c ) =>
					c.name.startsWith( `kubio` )
				) || null;

		if ( ! kubioCats || ! kubioCats.length ) {
			return null;
		}

		sectionCategories = kubioCats.map( ( c ) => ( {
			name: c.name,
			localName: toLocalCategoryName( c.name.split( '/' ).pop() ),
		} ) );
	}

	// the section's own category written as the categories are ( the FAQ designs' "f.a.q." is "faq": with the dots
	// it matched no category and the FAQ sections had no previous / next buttons )
	const categoryProp = toLocalCategoryName(
		get( blockAttributes, 'kubioAI.meta.category' )
	);
	let filteredCategory = null;

	if ( categoryProp ) {
		filteredCategory = sectionCategories.find( ( c ) =>
			areCategoriesSimilar( categoryProp, c.localName )
		);
	} else {
		const anchor = get( blockAttributes, 'anchor', '' );

		filteredCategory = sectionCategories.find( ( c ) => {
			if ( ! c.name.startsWith( `kubio-${ area }` ) ) {
				return false;
			}

			return areCategoriesSimilar( anchor, c.localName );
		} );
	}

	let category = filteredCategory ? filteredCategory.name : null;

	if ( category ) {
		category = category.replace( /\s+/, '-' );
	}

	return category;
};

/**
 * Puts a block's design on an existing block, keeping its client id ( its selection and session data stay ): its
 * attributes ( the ones the design has not cleared ) and its inner blocks. Another block type is replaced.
 *
 * @param {Object} registry the data registry
 * @param {string} clientId the block shown
 * @param {Object} block    the design ( a block )
 * @return {string} the client id of the block showing the design
 */
const replaceBlockInPlace = ( registry, clientId, block ) => {
	const current = registry.select( 'core/block-editor' ).getBlock( clientId );
	const { updateBlockAttributes, replaceInnerBlocks, replaceBlocks } =
		registry.dispatch( 'core/block-editor' );
	if ( ! current || current.name !== block.name ) {
		replaceBlocks( clientId, block );
		muteTransitionsWhileStyling( block.clientId );
		return block.clientId;
	}
	muteTransitionsWhileStyling( clientId );

	const attributes = { ...block.attributes };
	Object.keys( current.attributes ).forEach( ( key ) => {
		if ( ! ( key in attributes ) ) {
			attributes[ key ] = undefined;
		}
	} );
	registry.batch( () => {
		updateBlockAttributes( clientId, attributes );
		replaceInnerBlocks( clientId, block.innerBlocks, false );
	} );
	return clientId;
};

/**
 * The same for a header / footer: its section ( the one switched ) keeps its client id when the new blocks have one of
 * the same type, the design put on it in place; the other blocks ( the navigation ) are replaced ( user, 2026-11-20 ).
 * Without such a match all the part's blocks are replaced.
 *
 * @param {Object}   registry     the data registry
 * @param {string}   parentId     the header / footer
 * @param {string}   keepId       its section switched
 * @param {Object[]} blocks       the new blocks
 * @param {number}   sectionIndex where the section is in the new blocks ( -1: none )
 * @return {string[]} the client ids of the blocks showing them, in their order
 */
const replaceInnerBlocksInPlace = (
	registry,
	parentId,
	keepId,
	blocks,
	sectionIndex
) => {
	const current = registry
		.select( 'core/block-editor' )
		.getBlocks( parentId );
	const kept = current.find( ( block ) => block.clientId === keepId );
	muteTransitionsWhileStyling( parentId );
	const { replaceInnerBlocks, removeBlocks, insertBlocks } =
		registry.dispatch( 'core/block-editor' );
	if ( ! kept || kept.name !== blocks[ sectionIndex ]?.name ) {
		replaceInnerBlocks( parentId, blocks );
		return blocks.map( ( block ) => block.clientId );
	}

	const before = blocks.slice( 0, sectionIndex );
	const after = blocks.slice( sectionIndex + 1 );
	registry.batch( () => {
		const others = current
			.filter( ( block ) => block.clientId !== keepId )
			.map( ( block ) => block.clientId );
		if ( others.length ) {
			removeBlocks( others, false );
		}
		if ( before.length ) {
			insertBlocks( before, 0, parentId, false );
		}
		if ( after.length ) {
			insertBlocks( after, sectionIndex + 1, parentId, false );
		}
		replaceBlockInPlace( registry, keepId, blocks[ sectionIndex ] );
	} );
	return blocks.map( ( block, index ) =>
		index === sectionIndex ? keepId : block.clientId
	);
};

/**
 * The section's original design while it shows one switched to with Back / Next, in the session store on its client id
 * ( this page load only, gone on reload ): the revert puts it back. The original is the section as it was before the
 * first switch; switching again keeps it, an edit of the switched section makes that the new original ( the reset point
 * no longer counts, user 2026-11-20 ). In a header / footer the switch replaces the part's blocks: the original is all
 * of them.
 */
const RESET_POINT_PROP = 'sectionResetPoint';

// the content of a block tree, without its client ids and its lock ( the editor locks some navigation blocks once they
// are in the page: not an edit, user 2026-11-20 )
const contentOf = ( blocks ) =>
	JSON.stringify(
		blocks.map( function strip( { name, attributes, innerBlocks } ) {
			// eslint-disable-next-line no-unused-vars
			const { lock, ...content } = attributes;
			return {
				name,
				attributes: content,
				innerBlocks: innerBlocks.map( strip ),
			};
		} )
	);

// the blocks a switch replaces: the section, or the blocks of its header / footer
const blocksOf = ( select, sectionId, partId ) => {
	const { getBlock, getBlocks } = select( 'core/block-editor' );
	if ( partId ) {
		return getBlocks( partId );
	}
	const block = getBlock( sectionId );
	return block ? [ block ] : [];
};

// the section's reset point, while it shows a switched design the user did not edit
const getResetPoint = ( select, sectionId ) => {
	const point = select( SESSION_STORE_KEY ).getProp(
		sectionId,
		RESET_POINT_PROP,
		null
	);
	// no content yet: the design is still settling, nothing the user did
	if (
		! point ||
		( point.content !== null &&
			point.content !==
				contentOf( blocksOf( select, sectionId, point.partId ) ) )
	) {
		return null;
	}
	return point;
};

/**
 * A switched design changes on its own a moment after it is in the page ( a slider item forces its background layer,
 * the editor locks navigation blocks ): those are not edits. So the switched design is taken as it is at the user's
 * next action ( a key, a click, a drop, anywhere in the editor ), before that action changes anything: an edit always
 * starts with one ( user, 2026-11-20 ).
 */
const pendingSnapshots = new Map();
const USER_ACTIONS = [ 'keydown', 'pointerdown', 'drop', 'paste' ];

const editorDocuments = () => {
	const documents = [ window.document ];
	window.document.querySelectorAll( 'iframe' ).forEach( ( frame ) => {
		try {
			if ( frame.contentDocument ) {
				documents.push( frame.contentDocument );
			}
		} catch ( e ) {
			// another origin's frame
		}
	} );
	return documents;
};

let listenedDocuments = [];
const onUserAction = () => {
	listenedDocuments.forEach( ( doc ) =>
		USER_ACTIONS.forEach( ( type ) =>
			doc.removeEventListener( type, onUserAction, true )
		)
	);
	listenedDocuments = [];

	const snapshots = [ ...pendingSnapshots.entries() ];
	pendingSnapshots.clear();
	snapshots.forEach( ( [ sectionId, registry ] ) => {
		const point = registry
			.select( SESSION_STORE_KEY )
			.getProp( sectionId, RESET_POINT_PROP, null );
		if ( point && point.content === null ) {
			registry
				.dispatch( SESSION_STORE_KEY )
				.setProp( sectionId, RESET_POINT_PROP, {
					...point,
					content: contentOf(
						blocksOf( registry.select, sectionId, point.partId )
					),
				} );
		}
	} );
};

const snapshotOnNextAction = ( registry, sectionId ) => {
	pendingSnapshots.set( sectionId, registry );
	if ( listenedDocuments.length ) {
		return;
	}
	listenedDocuments = editorDocuments();
	listenedDocuments.forEach( ( doc ) =>
		USER_ACTIONS.forEach( ( type ) =>
			doc.addEventListener( type, onUserAction, true )
		)
	);
};

// the block patterns: getAllPatterns is a private selector of the block editor fork ( block-editor/src/lock-unlock.ts )
const selectAllPatterns = ( select ) => {
	const unlock = window.top?.kubioEditorUnlock;
	if ( ! unlock ) {
		return EMPTY_ARRAY;
	}
	return (
		unlock( select( 'core/block-editor' ) ).getAllPatterns?.() ||
		EMPTY_ARRAY
	);
};

const isHeaderCategory = ( category ) =>
	( category || '' ).startsWith( 'kubio-header/' );

/**
 * What tells a header design's hero from another's: the design without its navigation, style refs, ids and hashes
 * ( every design gets its own ). Many header designs share a hero and differ only in their navigation ( Cobalt's inner
 * headers: 56 designs, 15 heroes ); the hero's arrows switched to the same hero.
 *
 * @param {Object} pattern a header design ( its content is a kubio/header template )
 * @return {string|null} the key, null for a design with only a navigation
 */
const heroKeys = new WeakMap();
const getPatternHeroKey = ( pattern ) => {
	if ( ! pattern ) {
		return null;
	}
	if ( heroKeys.has( pattern ) ) {
		return heroKeys.get( pattern );
	}
	const parts = ( pattern.content?.[ 2 ] || [] ).filter(
		( child ) => child?.[ 0 ] !== 'kubio/navigation'
	);
	const key = parts.length
		? JSON.stringify( parts ).replace( /"(styleRef|id|hash)":"[^"]*"/g, '' )
		: null;
	heroKeys.set( pattern, key );
	return key;
};

/**
 * The header designs, one for each hero, the first design holding it, in the library's order. A design with only a
 * navigation is left out: switched to, it took the hero away.
 *
 * @param {Object[]} patterns the header designs
 * @return {Object[]} one design for each hero
 */
const uniqueHeroPatterns = ( patterns ) => {
	const byHero = new Map();
	patterns.forEach( ( pattern ) => {
		const key = getPatternHeroKey( pattern );
		if ( key && ! byHero.has( key ) ) {
			byHero.set( key, pattern );
		}
	} );
	return [ ...byHero.values() ];
};

const isNavigationPart = ( part ) => part?.[ 0 ] === 'kubio/navigation';
const getHeroParts = ( template ) =>
	( template?.[ 2 ] || [] ).filter( ( part ) => ! isNavigationPart( part ) );
const getNavigationParts = ( template ) =>
	( template?.[ 2 ] || [] ).filter( isNavigationPart );

/**
 * A template's values by their path, without the style refs, ids and hashes ( every design gets its own ).
 *
 * @param {Array|Object|string|number|boolean} value a template ( [ name, attributes, inner templates ] ) or a part of one
 * @param {string}                             path  where the value is
 * @param {Map}                                out   the values found so far
 * @return {Map} path → value
 */
const flattenTemplate = ( value, path = '', out = new Map() ) => {
	if ( value && typeof value === 'object' ) {
		Object.keys( value ).forEach( ( key ) => {
			if ( ! [ 'styleRef', 'id', 'hash' ].includes( key ) ) {
				flattenTemplate( value[ key ], `${ path }.${ key }`, out );
			}
		} );
	} else {
		out.set( path, value );
	}
	return out;
};

// a design's hero and navigation values, flattened once ( the arrows ask on every change of the header )
const designValues = new WeakMap();
const getDesignValues = ( pattern, navigation ) => {
	if ( ! designValues.has( pattern ) ) {
		designValues.set( pattern, {} );
	}
	const values = designValues.get( pattern );
	const name = navigation ? 'navigation' : 'hero';
	if ( ! values[ name ] ) {
		const parts = navigation
			? getNavigationParts( pattern.content )
			: getHeroParts( pattern.content );
		values[ name ] = parts.length ? flattenTemplate( parts ) : null;
	}
	return values[ name ];
};

// how much of a design may differ from the header and still be its design: a theme's own header is a library design
// saved with small changes ( Cobalt's front page: 4 of the 246 values of "Home Header Default Cobalt", a column's
// tablet / mobile width and a hover color; the next closest hero differs in 13 )
const SAME_DESIGN_SHARE = 0.03;

/**
 * The design a header without a design id shows ( a theme's template: no lastSectionId, no cloudPresetId ), found by
 * its content: the closest design, if it differs in few values. Without it the arrows started at the first design,
 * often the same hero or navigation.
 *
 * @param {Object[]} patterns     the designs offered
 * @param {Array}    currentParts the header's hero or navigation, as templates
 * @param {boolean}  navigation   compare the navigations ( else the heroes )
 * @return {number} the design's index, -1 for none
 */
const findShownDesign = ( patterns, currentParts, navigation ) => {
	if ( ! currentParts?.length ) {
		return -1;
	}
	const current = flattenTemplate( currentParts );
	let found = -1;
	let foundShare = SAME_DESIGN_SHARE;
	patterns.forEach( ( pattern, index ) => {
		const values = getDesignValues( pattern, navigation );
		if ( ! values ) {
			return;
		}
		let differences = 0;
		values.forEach( ( value, path ) => {
			if ( current.get( path ) !== value ) {
				differences++;
			}
		} );
		// a block the header has more ( a design's values are only its own )
		current.forEach( ( value, path ) => {
			if (
				path.endsWith( '.0' ) &&
				typeof value === 'string' &&
				value.includes( '/' ) &&
				! values.has( path )
			) {
				differences++;
			}
		} );
		const share = differences / values.size;
		if ( share <= foundShare ) {
			found = index;
			foundShare = share;
		}
	} );
	return found;
};

/**
 * A header's hero or navigation as templates ( [ name, attributes, inner templates ] ), as the designs hold them.
 *
 * @param {(clientId: string) => Object[]} getBlocks  the block editor's getBlocks
 * @param {string}                         headerId   the header's client id
 * @param {boolean}                        navigation the navigation ( else the hero )
 * @return {Array} the templates
 */
const getHeaderParts = ( getBlocks, headerId, navigation ) => {
	const toTemplate = ( block ) => [
		block.name,
		block.attributes,
		getBlocks( block.clientId ).map( toTemplate ),
	];
	return getBlocks( headerId )
		.filter( ( block ) =>
			navigation
				? block.name === 'kubio/navigation'
				: block.name !== 'kubio/navigation'
		)
		.map( toTemplate );
};

// the designs of a category, by the patterns list and the theme: every section of the canvas asks for its category, the
// patterns list only changes when patterns are registered ( the theme is in the key: it can still be loading )
const designsCache = new WeakMap();

const getDesigns = ( allPatterns, category, navigationsOnly ) => {
	let byCategory = designsCache.get( allPatterns );
	if ( ! byCategory ) {
		byCategory = new Map();
		designsCache.set( allPatterns, byCategory );
	}

	const theme = globalSelect( 'core' )?.getCurrentTheme();
	const key = [
		theme?.template,
		theme?.stylesheet,
		navigationsOnly ? '\0navigations' : category,
	].join( '|' );
	if ( byCategory.has( key ) ) {
		return byCategory.get( key );
	}

	const designs = allPatterns.filter( ( p ) => {
		if ( ! p.cloudPresetId ) {
			return false;
		}

		// a navigation: every header design's ( front and inner ), only its navigation is taken
		if (
			navigationsOnly
				? ! ( p.categories?.[ 0 ] || '' ).startsWith( 'kubio-header/' )
				: ! p.categories.includes( category )
		) {
			return false;
		}

		const tags = [ ...( p.internalTags || [] ), ...( p.publicTags || [] ) ];

		const isTheme = tags.some( ( t ) => t.startsWith( 'theme-' ) );

		// another theme's designs left out, the current theme's kept ( a theme with its own sections only has those ).
		// Only the tags are passed: a copy of the pattern ( { ...p } ) would read its lazy content
		if (
			isTheme &&
			! isPatternAvailableInCurrentTheme( { internalTags: tags } )
		) {
			return false;
		}

		return true;
	} );

	// a navigation: each navigation once ( many designs share one ); a header: each hero once
	let patterns = designs;
	if ( navigationsOnly ) {
		patterns = uniqueNavigationPatterns( designs );
	} else if ( isHeaderCategory( category ) ) {
		patterns = uniqueHeroPatterns( designs );
	}
	const result = { designs, patterns };
	byCategory.set( key, result );
	return result;
};

/**
 * The cloud designs of a category ( other themes' left out ), and the ones before and after the current one, as a
 * carousel.
 *
 * @param {Array}   allPatterns     the block patterns
 * @param {string}  category        the designs' category
 * @param {string}  lastSectionId   the current design's cloud preset id, if any
 * @param {boolean} navigationsOnly a navigation swapped: the navigations the designs hold, each once
 * @param {Array}   currentParts    a header's hero or navigation as templates: the design shown, found by its content
 *                                  when no id names it
 * @return {{prevSection: Object, nextSection: Object, position: number, total: number}} position: -1 for none of them
 */
const getDesignsAround = (
	allPatterns,
	category,
	lastSectionId,
	navigationsOnly = false,
	currentParts = null
) => {
	// a navigation: the current one found by its navigation
	const { designs, patterns } = getDesigns(
		allPatterns,
		category,
		navigationsOnly
	);

	let prev = null;
	let next = null;
	// where the current design is in the list ( -1: none of them yet )
	let current = -1;

	if ( lastSectionId && navigationsOnly ) {
		const lastDesign = designs.find(
			( p ) => p.cloudPresetId === lastSectionId
		);
		const key = lastDesign ? getPatternNavigationKey( lastDesign ) : null;
		current = key
			? patterns.findIndex(
					( p ) => getPatternNavigationKey( p ) === key
			  )
			: -1;
	} else if ( lastSectionId && isHeaderCategory( category ) ) {
		// a header: the current one found by its hero ( the design it came from can be one left out, sharing its hero )
		const lastDesign = designs.find(
			( p ) => p.cloudPresetId === lastSectionId
		);
		const key = lastDesign ? getPatternHeroKey( lastDesign ) : null;
		current = key
			? patterns.findIndex( ( p ) => getPatternHeroKey( p ) === key )
			: -1;
	} else if ( lastSectionId ) {
		current = patterns.findIndex(
			( p ) => p.cloudPresetId === lastSectionId
		);
	}

	if (
		current === -1 &&
		currentParts &&
		( navigationsOnly || isHeaderCategory( category ) )
	) {
		current = findShownDesign( patterns, currentParts, navigationsOnly );
	}

	// a carousel: after the last design comes the first one, before the first the last one
	const count = patterns.length;
	if ( current !== -1 && count > 1 ) {
		prev = patterns[ ( current - 1 + count ) % count ];
		next = patterns[ ( current + 1 ) % count ];
	} else if ( current === -1 && count ) {
		// none of the designs yet: the first one next, the last one before
		prev = patterns[ count - 1 ];
		next = patterns[ 0 ];
	}

	return {
		prevSection: prev,
		nextSection: next,
		position: current,
		total: patterns.length,
	};
};

const { CONTENT, NAVIGATION } = getNamesOfBlocks();

/**
 * A header's navigation switched to the navigation of the previous / next header design ( as the canvas handles switch
 * a hero ): only the navigation is taken, in this one's place, with this one's name and ID; the hero and the rest of
 * the header stay as they are.
 *
 * @param {string} clientId the navigation's
 * @return {Object} as useSwapSections
 */
export const useSwapNavigation = ( clientId ) => {
	const templateId = useSelect(
		( select ) => select( STORE_KEY ).getTemplateId(),
		[]
	);

	const { attributes, isEligible } = useSelect(
		( select ) => {
			const { getBlockAttributes, getBlockRootClientId, getBlockName } =
				select( 'core/block-editor' );
			const parentId = getBlockRootClientId( clientId );
			return {
				attributes: getBlockAttributes( clientId ) || EMPTY_OBJECT,
				// only on a theme that swaps the navigation alone ( kubio_change_navigation )
				isEligible:
					isNavigationSwapSupported( select ) &&
					!! parentId &&
					getBlockName( parentId ) === 'kubio/header',
			};
		},
		[ clientId ]
	);

	const allPatterns = useSelect( selectAllPatterns, [] );
	const registry = useRegistry();

	const { prevSection, nextSection, position, total } = useMemo( () => {
		if ( ! isEligible ) {
			return { prevSection: null, nextSection: null };
		}

		const { getBlocks, getBlockRootClientId } =
			registry.select( 'core/block-editor' );

		const area = templateId?.endsWith( '//front-page' )
			? 'front-header'
			: 'inner-header';

		return getDesignsAround(
			allPatterns,
			guessSectionCategory( attributes, area ),
			attributes?.attrs?.lastSectionId || null,
			true,
			getHeaderParts( getBlocks, getBlockRootClientId( clientId ), true )
		);
	}, [
		allPatterns,
		attributes,
		clientId,
		isEligible,
		registry,
		templateId,
	] );

	const swap = useCallback(
		( direction ) => {
			const design = 'next' === direction ? nextSection : prevSection;

			if ( ! isEligible || ! design ) {
				return;
			}

			const header = refreshBlockStyleRefs(
				transformTemplateToBlock( design.content )
			);
			const navigation = header?.innerBlocks?.find(
				( block ) => block.name === NAVIGATION
			);

			if ( ! navigation ) {
				return;
			}

			const nextNavigation = {
				...navigation,
				attributes: {
					...navigation.attributes,
					anchor: attributes.anchor,
					attrs: {
						...navigation.attributes?.attrs,
						name: attributes.attrs?.name,
						lastSectionId: design.cloudPresetId,
					},
				},
			};
			// in place: the navigation keeps its client id, as a switched section does
			const shownId = replaceBlockInPlace(
				registry,
				clientId,
				nextNavigation
			);
			registry.dispatch( 'core/block-editor' ).selectBlock( shownId );
		},
		[ attributes, clientId, isEligible, nextSection, prevSection, registry ]
	);

	return {
		swap,
		hasNext: !! nextSection,
		hasPrevious: !! prevSection,
		nextSection,
		prevSection,
		position: position ?? -1,
		total: total || 0,
		isEligible,
	};
};

export const useSwapSections = ( dataHelper ) => {
	const templateId = useSelect(
		( select ) => select( STORE_KEY ).getTemplateId(),
		[]
	);

	const isEligible =
		dataHelper.getParentClientId() &&
		! dataHelper.hasDescendantOfType( CONTENT );

	const { area, parentClientId } = useMemo( () => {
		if ( ! isEligible ) {
			return { area: null, parentClientId: null };
		}

		const parent = dataHelper.withParent();
		let currentArea = 'content';
		switch ( parent.blockName ) {
			case 'kubio/header':
				// no template id while a template part is open on its own
				if ( templateId?.endsWith( '//front-page' ) ) {
					currentArea = 'front-header';
				} else {
					currentArea = 'inner-header';
				}

				break;
			case 'kubio/footer':
				currentArea = 'footer';
				break;
			default:
				currentArea = 'content';
				break;
		}

		return { area: currentArea, parentClientId: parent.clientId };
	}, [ dataHelper, isEligible, templateId ] );

	const attributes = dataHelper?.localData || EMPTY_OBJECT;

	const allPatterns = useSelect( selectAllPatterns, [] );
	const registry = useRegistry();

	const { prevSection, nextSection, position, total } = useMemo( () => {
		if ( ! isEligible ) {
			return { prevSection: null, nextSection: null };
		}

		const category = guessSectionCategory( attributes, area );

		const { attrs } = attributes;

		const {
			lastSectionId: lastFromAttrs = null,
			isPlaceholder,
			placeHolderId,
		} = attrs || EMPTY_OBJECT;

		const cloudPresetId = get( attributes, 'kubioAI.meta.cloudPresetId' );

		let lastSectionId = lastFromAttrs || cloudPresetId || null;

		if ( isPlaceholder ) {
			lastSectionId = placeHolderId || lastSectionId;
		}

		// a header's hero: the design shown found by its content when no id names it ( a theme's own header )
		const heroParts =
			isHeaderCategory( category ) && parentClientId
				? getHeaderParts(
						registry.select( 'core/block-editor' ).getBlocks,
						parentClientId,
						false
				  )
				: null;

		return getDesignsAround(
			allPatterns,
			category,
			lastSectionId,
			false,
			heroParts
		);
	}, [
		allPatterns,
		area,
		attributes,
		isEligible,
		parentClientId,
		registry,
	] );
	const sectionId = dataHelper.clientId;
	// a header / footer switch replaces the part's blocks
	const partId = area && area !== 'content' ? parentClientId : null;

	// the client id of the section showing the new design ( the same one, unless the block type changed ); null when
	// nothing was switched
	const switchDesign = useCallback(
		( direction ) => {
			if ( ! isEligible ) {
				return null;
			}

			const section = 'next' === direction ? nextSection : prevSection;

			if ( ! section ) {
				return null;
			}
			const { selectBlock } = registry.dispatch( 'core/block-editor' );

			const nextBlock = refreshBlockStyleRefs(
				transformTemplateToBlock( section.content )
			);

			switch ( area ) {
				case 'front-header':
				case 'inner-header':
				case 'footer':
					let sectionIndex = -1;
					const nextInnerBlocks = nextBlock.innerBlocks.map(
						( block, index ) => {
							if (
								block.name === SECTION ||
								block.name === HERO
							) {
								// the first one: the section switched keeps its client id with its design ( a footer can have
								// several sections, user 2026-11-20 )
								if ( sectionIndex === -1 ) {
									sectionIndex = index;
								}
								return {
									...block,
									attributes: {
										...block.attributes,
										attrs: {
											...block.attributes?.attrs,
											lastSectionId:
												section.cloudPresetId,
										},
									},
								};
							}

							return block;
						}
					);

					const ids = replaceInnerBlocksInPlace(
						registry,
						parentClientId,
						dataHelper.clientId,
						nextInnerBlocks,
						sectionIndex
					);
					const toSelectId =
						sectionIndex === -1 ? null : ids[ sectionIndex ];
					if ( toSelectId ) {
						selectBlock( toSelectId );
					}

					return toSelectId;
				default:
					const shownId = replaceBlockInPlace(
						registry,
						dataHelper.clientId,
						{
							...nextBlock,
							attributes: {
								...nextBlock.attributes,
								attrs: {
									...nextBlock.attributes?.attrs,
									lastSectionId: section.cloudPresetId,
								},
							},
						}
					);
					selectBlock( shownId );
					return shownId;
			}
		},
		[
			area,
			dataHelper.clientId,
			isEligible,
			nextSection,
			parentClientId,
			prevSection,
			registry,
		]
	);

	const setResetPoint = useCallback(
		( clientId, point ) =>
			registry
				.dispatch( SESSION_STORE_KEY )
				.setProp( clientId, RESET_POINT_PROP, point ),
		[ registry ]
	);

	// a switch keeps the original design for the revert
	const sectionSwap = useCallback(
		( direction ) => {
			const { original, originalSectionId } = getResetPoint(
				registry.select,
				sectionId
			) || {
				original: blocksOf( registry.select, sectionId, partId ),
				originalSectionId: sectionId,
			};
			setResetPoint( sectionId, null );

			const shownId = switchDesign( direction );
			if ( ! shownId ) {
				return null;
			}
			// what an edit is compared to: the design once it settled, taken at the user's next action ( see below )
			setResetPoint( shownId, {
				partId,
				original,
				originalSectionId,
				content: null,
			} );
			snapshotOnNextAction( registry, shownId );
			return shownId;
		},
		[ partId, registry, sectionId, setResetPoint, switchDesign ]
	);

	const resetPoint = useSelect(
		( select ) => getResetPoint( select, sectionId ),
		[ sectionId ]
	);
	const hasResetPoint = !! resetPoint;

	// back to the original design, in place too ( the section keeps its client id )
	const reset = useCallback( () => {
		const point = getResetPoint( registry.select, sectionId );
		if ( ! point ) {
			return;
		}
		setResetPoint( sectionId, null );

		const index = point.partId
			? point.original.findIndex(
					( block ) => block.clientId === point.originalSectionId
			  )
			: 0;
		const ids = point.partId
			? replaceInnerBlocksInPlace(
					registry,
					point.partId,
					sectionId,
					point.original,
					index
			  )
			: [
					replaceBlockInPlace(
						registry,
						sectionId,
						point.original[ 0 ]
					),
			  ];
		registry
			.dispatch( 'core/block-editor' )
			.selectBlock( ids[ index ] ?? sectionId );
	}, [ registry, sectionId, setResetPoint ] );

	return {
		swap: sectionSwap,
		reset,
		hasResetPoint,
		// the blocks the revert puts back ( the section, or its header / footer's blocks ), for the revert tab's preview
		originalBlocks: resetPoint?.original || null,
		hasNext: !! nextSection,
		hasPrevious: !! prevSection,
		nextSection,
		prevSection,
		// the current design ( 0 based, -1 when it is none of the list ) and how many there are
		position: position ?? -1,
		total: total || 0,
		isEligible,
	};
};
