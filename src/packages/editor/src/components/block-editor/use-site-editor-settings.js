/**
 * WordPress dependencies
 */
import { useDispatch, useRegistry, useSelect } from '@wordpress/data';
import { useEffect, useMemo, useRef } from '@wordpress/element';
import { store as coreStore } from '@wordpress/core-data';
/**
 * Internal dependencies
 */
import { useNaturalDrag } from '@kubio/core-hooks';
import { STORE_KEY } from '../../store/constants';

import inserterMediaCategories from './inserter-media-categories';

function useArchiveLabel( templateSlug ) {
	const taxonomyMatches = templateSlug?.match(
		/^(category|tag|taxonomy-([^-]+))$|^(((category|tag)|taxonomy-([^-]+))-(.+))$/
	);
	let taxonomy;
	let term;
	let isAuthor = false;
	let authorSlug;
	if ( taxonomyMatches ) {
		// If is for a all taxonomies of a type
		if ( taxonomyMatches[ 1 ] ) {
			taxonomy = taxonomyMatches[ 2 ]
				? taxonomyMatches[ 2 ]
				: taxonomyMatches[ 1 ];
		}
		// If is for a all taxonomies of a type
		else if ( taxonomyMatches[ 3 ] ) {
			taxonomy = taxonomyMatches[ 6 ]
				? taxonomyMatches[ 6 ]
				: taxonomyMatches[ 4 ];
			term = taxonomyMatches[ 7 ];
		}
		taxonomy = taxonomy === 'tag' ? 'post_tag' : taxonomy;

		//getTaxonomy( 'category' );
		//wp.data.select('core').getEntityRecords( 'taxonomy', 'category', {slug: 'newcat'} );
	} else {
		const authorMatches = templateSlug?.match( /^(author)$|^author-(.+)$/ );
		if ( authorMatches ) {
			isAuthor = true;
			if ( authorMatches[ 2 ] ) {
				authorSlug = authorMatches[ 2 ];
			}
		}
	}
	return useSelect(
		( select ) => {
			const { getEntityRecords, getTaxonomy, getAuthors } =
				select( coreStore );
			let archiveTypeLabel;
			let archiveNameLabel;
			if ( taxonomy ) {
				archiveTypeLabel =
					getTaxonomy( taxonomy )?.labels?.singular_name;
			}
			if ( term ) {
				const records = getEntityRecords( 'taxonomy', taxonomy, {
					slug: term,
					per_page: 1,
				} );
				if ( records && records[ 0 ] ) {
					archiveNameLabel = records[ 0 ].name;
				}
			}
			if ( isAuthor ) {
				archiveTypeLabel = 'Author';
				if ( authorSlug ) {
					const authorRecords = getAuthors( { slug: authorSlug } );
					if ( authorRecords && authorRecords[ 0 ] ) {
						archiveNameLabel = authorRecords[ 0 ].name;
					}
				}
			}
			return {
				archiveTypeLabel,
				archiveNameLabel,
			};
		},
		[ authorSlug, isAuthor, taxonomy, term ]
	);
}

export function useSiteEditorSettings() {
	const { setOpenInserter } = useDispatch( STORE_KEY );
	const {
		storedSettings,
		canvasMode,
		templateType,
		siteSettings,
		selectedClientId,
	} = useSelect(
		( select ) => {
			const { canUser, getEntityRecord } = select( coreStore );
			const { getSettings, getCanvasMode, getEditedPostType } =
				select( STORE_KEY );
			const { getSelectedBlockClientId } = select( 'core/block-editor' );

			return {
				storedSettings: getSettings( setOpenInserter ),
				canvasMode: getCanvasMode?.(),
				templateType: getEditedPostType(),
				siteSettings: canUser( 'read', 'settings' )
					? getEntityRecord( 'root', 'site' )
					: undefined,
				selectedClientId: getSelectedBlockClientId(),
			};
		},
		[ setOpenInserter ]
	);

	const registry = useRegistry();
	const prevSelectedClientId = useRef( selectedClientId );

	useEffect( () => {
		if ( selectedClientId !== prevSelectedClientId.current ) {
			prevSelectedClientId.current = selectedClientId;
			// a block dropped from the inserter is selected, the Add panel stays open for the next one ( user,
			// 2026-11-20; use-on-block-drop marks the drop )
			const isInserterDrop =
				selectedClientId &&
				registry
					.select( 'core/block-editor' )
					.wasBlockJustInserted(
						selectedClientId,
						'kubio-inserter-drop'
					);
			if ( ! isInserterDrop ) {
				setOpenInserter( false, null );
			}
		}
	}, [ selectedClientId, setOpenInserter, registry ] );

	const settingsBlockPatterns =
		storedSettings.__experimentalAdditionalBlockPatterns ?? // WP 6.0
		storedSettings.__experimentalBlockPatterns; // WP 5.9
	const settingsBlockPatternCategories =
		storedSettings.__experimentalAdditionalBlockPatternCategories ?? // WP 6.0
		storedSettings.__experimentalBlockPatternCategories; // WP 5.9

	const {
		restBlockPatterns,
		restBlockPatternCategories,
		templateSlug,
		userPatternCategories,
	} = useSelect( ( select ) => {
		const { getEditedPostType, getEditedPostId } = select( STORE_KEY );
		const { getEditedEntityRecord, getUserPatternCategories } =
			select( coreStore );
		const usedPostType = getEditedPostType();
		const usedPostId = getEditedPostId();
		const _record = getEditedEntityRecord(
			'postType',
			usedPostType,
			usedPostId
		);
		return {
			restBlockPatterns: select( coreStore ).getBlockPatterns(),
			restBlockPatternCategories:
				select( coreStore ).getBlockPatternCategories(),
			templateSlug: _record.slug,
			userPatternCategories: getUserPatternCategories?.() || [],
		};
	}, [] );
	const archiveLabels = useArchiveLabel( templateSlug );
	const [ naturalDrag ] = useNaturalDrag();

	const blockPatterns = useMemo(
		() =>
			[
				...( settingsBlockPatterns || [] ),
				...( restBlockPatterns || [] ),
			]
				.filter(
					( x, index, arr ) =>
						index === arr.findIndex( ( y ) => x.name === y.name )
				)
				.filter( ( { postTypes } ) => {
					return (
						! postTypes ||
						( Array.isArray( postTypes ) &&
							postTypes.includes( templateType ) )
					);
				} ),
		[ settingsBlockPatterns, restBlockPatterns, templateType ]
	);

	const blockPatternCategories = useMemo(
		() =>
			[
				...( settingsBlockPatternCategories || [] ),
				...( restBlockPatternCategories || [] ),
			].filter(
				( x, index, arr ) =>
					index === arr.findIndex( ( y ) => x.name === y.name )
			),
		[ settingsBlockPatternCategories, restBlockPatternCategories ]
	);
	return useMemo( () => {
		const {
			__experimentalAdditionalBlockPatterns,
			__experimentalAdditionalBlockPatternCategories,
			focusMode,
			...restStoredSettings
		} = storedSettings;

		return {
			...restStoredSettings,
			inserterMediaCategories,
			__experimentalBlockPatterns: blockPatterns,
			__experimentalBlockPatternCategories: blockPatternCategories,
			__experimentalUserPatternCategories: userPatternCategories,
			focusMode: canvasMode === 'view' && focusMode ? false : focusMode,
			__experimentalArchiveTitleTypeLabel: archiveLabels.archiveTypeLabel,
			__experimentalArchiveTitleNameLabel: archiveLabels.archiveNameLabel,
			pageOnFront: siteSettings?.page_on_front,
			pageForPosts: siteSettings?.page_for_posts,
			// Kubio has its own states system ( the advanced panel ), so the core block states UI stays off here.
			// The default editor keeps core's behaviour.
			blockStatesEditingEnabled: false,
			responsiveEditingEnabled: false,
			// a theme's template part ( Ipsum's footer / search bar ) is edited in place, block by block, as on WP 7.1;
			// WP 7.2 would lock it as a content-only section. Unsynced patterns stay sections ( Edit pattern unlocks them )
			disableContentOnlyForTemplateParts: true,
			// the fork's block drag: a selected block dragged by itself ( on ) or only by its toolbar drag handle ( off )
			kubioNaturalDrag: naturalDrag,
		};
	}, [
		storedSettings,
		blockPatterns,
		blockPatternCategories,
		userPatternCategories,
		canvasMode,
		archiveLabels.archiveTypeLabel,
		archiveLabels.archiveNameLabel,
		siteSettings?.page_on_front,
		siteSettings?.page_for_posts,
		naturalDrag,
	] );
}
