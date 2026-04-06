import { useIsBlockGenerating } from '../../hooks/use-is-block-generating';

import { findPattern, initGenerationSession } from '@kubio/ai';
import { getNamesOfBlocks } from '@kubio/block-library';
import { AI_READY_TAG, INNER_HEADERS_CATEGORY } from '@kubio/constants';
import { useGlobalSessionProp } from '@kubio/editor-data';
import { Log } from '@kubio/log';
import { onOpenTemplateGalleryWithParams, kubioCloneDeep } from '@kubio/utils';
import { dispatch, select, useDispatch } from '@wordpress/data';
import { useCallback, useMemo } from '@wordpress/element';
import _, { cloneDeep, get, set } from 'lodash';
import { setInnerHeader } from '../../hooks/set-inner-header';
import {
	contentSectionReplaceContent,
	contentSectionReplaceDesign,
} from './content-section-generators';
import { footerReplaceContent, footerReplaceDesign } from './footer-generator';
import { headerReplaceContent, headerReplaceDesign } from './header-generator';
import { useSectionTransformProps } from './use-section-transform-props';
import shortid from 'shortid';

const { HEADER, FOOTER } = getNamesOfBlocks();

export const updateOverlappable = ( overlap ) => {
	// get hero accent
	const { getClientIdsWithDescendants, getBlock, getBlockIndex } =
		select( 'core/block-editor' );

	const { updateBlockAttributes, __unstableMarkLastChangeAsPersistent } =
		dispatch( 'core/block-editor' );

	const heroAccent = getClientIdsWithDescendants()
		.map( getBlock )
		.find(
			( block ) =>
				get( block, [
					'attributes',
					'kubioAI',
					'meta',
					'category',
				] ) === 'hero-accent'
		);

	if ( heroAccent && getBlockIndex( heroAccent.clientId ) === 0 ) {
		const nextKubioAttr = kubioCloneDeep( heroAccent.attributes.kubio );
		set(
			nextKubioAttr,
			'style.descendants.inner.margin.top.value',
			overlap ? -170 : 0
		);
		set( nextKubioAttr, 'props.overlapSection', overlap );
		set( nextKubioAttr, 'hash', shortid.generate() );

		__unstableMarkLastChangeAsPersistent();
		updateBlockAttributes( heroAccent.clientId, {
			kubio: nextKubioAttr,
		} );
	}
};

const useReplaceActions = () => {
	const { dataHelper, ...rest } = useSectionTransformProps();

	const [ usedItems, setUsedItems ] = useGlobalSessionProp(
		'kubioAISurpriseMeUsedItems',
		new Map()
	);

	const props = useMemo(
		() => ( {
			...rest,
			usedSections: {
				items: usedItems,
				setItems: setUsedItems,
			},
		} ),
		[ setUsedItems, rest, usedItems ]
	);

	const [ isGenerating, setIsRegenerating ] = useIsBlockGenerating(
		props.clientId
	);

	const { clearSelectedBlock } = useDispatch( 'core/block-editor' );

	const replaceDesign = useCallback(
		async ( nextTemplate, overwrittenProps = {} ) => {
			if ( isGenerating ) {
				return;
			}
			const mergedProps = _.merge( {}, props, overwrittenProps );
			clearSelectedBlock();
			setIsRegenerating( true );
			const endGenerationSession = initGenerationSession();
			try {
				switch ( mergedProps.name ) {
					case HEADER:
						const { pair, overlappable } =
							await headerReplaceDesign(
								mergedProps,
								nextTemplate
							);

						if ( mergedProps.isFrontPage && pair ) {
							await setInnerHeader(
								get( pair, [ 'content', '2' ], [] ),
								mergedProps.pageTitle,
								mergedProps.siteContext,
								mergedProps.pageContext
							);

							updateOverlappable(
								overlappable || mergedProps.overlappable
							);
						}

						break;
					case FOOTER:
						await footerReplaceDesign( mergedProps, nextTemplate );
						break;
					default:
						await contentSectionReplaceDesign(
							mergedProps,
							nextTemplate
						);
				}
			} catch ( e ) {
				Log.error( 'replaceDesign', e );
			} finally {
				endGenerationSession();
			}
			setIsRegenerating( false );
		},
		[ clearSelectedBlock, isGenerating, props, setIsRegenerating ]
	);

	const replaceContent = useCallback(
		async ( overwrittenProps = {} ) => {
			if ( isGenerating ) {
				return;
			}

			clearSelectedBlock();
			setIsRegenerating( true );
			const endGenerationSession = initGenerationSession();

			const mergedProps = _.merge( {}, props, overwrittenProps );

			try {
				switch ( mergedProps.name ) {
					case HEADER:
						await headerReplaceContent( mergedProps );
						break;
					case FOOTER:
						await footerReplaceContent( mergedProps );
						break;
					default:
						await contentSectionReplaceContent( mergedProps );
				}
			} catch ( e ) {
				Log.error( 'replaceDesign', e );
			} finally {
				endGenerationSession();
			}
			setIsRegenerating( false );
		},
		[ clearSelectedBlock, isGenerating, props, setIsRegenerating ]
	);

	const replaceDesignFromGallery = useCallback(
		( intermediateCallback = null ) => {
			if ( isGenerating ) {
				return;
			}
			const categoryType = ( () => {
				switch ( props.name ) {
					case HEADER:
						return 'kubio-header';
					case FOOTER:
						return 'kubio-footer';
					default:
						return 'kubio-content';
				}
			} )();

			const sectionCategory = get( props, 'sectionCategory', 'section' );
			const patternCategory = ( () => {
				//check if inner header category should be selected
				if ( categoryType === 'kubio-header' && ! props.isFrontPage ) {
					return INNER_HEADERS_CATEGORY;
				}

				return sectionCategory === 'section' ||
					categoryType !== 'kubio-content'
					? undefined
					: `${ categoryType }/${ sectionCategory }`;
			} )();

			let onActionFunc = async ( pattern, summary = '' ) => {
				const template = kubioCloneDeep( pattern.content );
				const cat = pattern.categories[ 0 ].split( '/' )[ 1 ];
				const pairPattern = pattern.pairCloudPresetId
					? findPattern( '*', {
							findBy: {
								cloudPresetId: pattern.pairCloudPresetId,
							},
					  } )
					: null;

				try {
					await replaceDesign( template, {
						sectionCategory: cat,
						pairPattern,
						summary,
						overlappable: [
							...( pattern.publicTags || [] ),
							...( pattern.internalTags || [] ),
						].includes( 'overlappable' ),
					} );
				} catch ( e ) {
					Log.error( 'replaceDesign', e );
				}
			};

			if ( intermediateCallback ) {
				const originalActionFunc = onActionFunc;
				onActionFunc = ( pattern ) =>
					intermediateCallback( pattern, originalActionFunc );
			}

			const templateGalleryParams = {
				page: 'sections',
				disabledPages: [ 'starterSite', 'pages' ],
				sections: {
					categoryType,
					category: patternCategory,
					internalTag: AI_READY_TAG,
					onActionFunc,
				},
			};

			onOpenTemplateGalleryWithParams( templateGalleryParams );
		},
		[ isGenerating, props, replaceDesign ]
	);

	return {
		replaceDesign,
		replaceContent,
		replaceDesignFromGallery,
		dataHelper,
	};
};

export { useReplaceActions };
