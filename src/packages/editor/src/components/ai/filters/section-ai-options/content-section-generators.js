import {
	getPageContentSectionTemplate,
	saveAiGeneralSettings,
} from '@kubio/ai';
import { Log } from '@kubio/log';
import { transformBlockToTemplate, kubioCloneDeep } from '@kubio/utils';
import { isNumber, noop, set, uniq } from 'lodash';
import {
	generateSectionBlocks,
	rephraseSectionBlocks,
} from '../../utils/generate-ai-blocks';

/**
 * Replace design to an existing section.
 * If the sectionTemplate is provided, it will be used the generate the content instead of taking a random one.
 *
 * @param {Object}   root0
 * @param {string}   root0.clientId
 * @param {string}   root0.sectionCategory
 * @param {Object}   root0.pageContext
 * @param {Object}   root0.siteContext
 * @param {string}   root0.pageTitle
 * @param {Function} root0.clearSelectedBlock
 * @param {Function} root0.selectBlock
 * @param {Array}    sectionTemplate
 * @param {string}   root0.summary
 * @param {Object}   root0.usedSections
 * @param {Function} root0.replaceBlocks
 * @param {Function} root0.setAIData
 * @param {number}   root0.currentSectionCloudId
 */
const contentSectionReplaceDesign = async (
	{
		clientId,
		sectionCategory,
		pageContext,
		siteContext,
		pageTitle,
		replaceBlocks,
		clearSelectedBlock = noop,
		setAIData = noop,
		summary = '',
		currentSectionCloudId = null,
		usedSections = null,
	},
	sectionTemplate
) => {
	/** @type {number[]} */
	let usedIds = [];

	if ( usedSections && usedSections.items.has( clientId ) ) {
		usedIds = [ ...usedSections.items.get( clientId ) ];
	}

	try {
		if ( ! sectionTemplate ) {
			Log.info(
				`Used sections: ${
					usedIds.join() || 'N/A'
				} | Section id: ${ currentSectionCloudId }`
			);

			const availablePatterns = getPageContentSectionTemplate( {
				category: sectionCategory,
				siteContext,
				returnAll: true,
				skipIds: isNumber( currentSectionCloudId )
					? [ currentSectionCloudId ]
					: [],
			} );

			let pattern = null;
			const filteredPatterns = availablePatterns.filter(
				( p ) => ! usedIds.includes( p.cloudPresetId )
			);
			if ( ! filteredPatterns.length ) {
				const nextId = usedIds.shift();
				pattern =
					availablePatterns.find(
						( p ) => p.cloudPresetId === nextId
					) || availablePatterns[ 0 ];
			} else {
				pattern = filteredPatterns[ 0 ];
				usedIds.push( pattern.cloudPresetId );
			}

			if (
				isNumber( currentSectionCloudId ) &&
				! usedIds.includes( currentSectionCloudId )
			) {
				usedIds.push( currentSectionCloudId );
			}

			sectionTemplate = pattern.template;
		}

		const [ nextBlock ] = await generateSectionBlocks( {
			section: {
				category: sectionCategory,
				template: sectionTemplate,
				summary,
			},
			pageContext,
			siteContext,
			pageTitle,
		} );

		replaceBlocks( clientId, nextBlock );

		const nextClientId = nextBlock[ 0 ].clientId;

		if ( usedSections ) {
			const nextUsed = new Map( usedSections.items );
			nextUsed.delete( clientId );
			nextUsed.set( nextClientId, uniq( usedIds ) );
			usedSections.setItems( nextUsed );
		}

		if ( pageContext.isFrontPage && sectionCategory === 'cta' ) {
			const nextSiteContext = kubioCloneDeep( siteContext );
			set( nextSiteContext, [ 'cta', 'pattern' ], {
				category: sectionCategory,
				template: nextBlock.map( transformBlockToTemplate ),
				summary,
			} );
			setAIData( nextSiteContext, 'siteContext' );
			saveAiGeneralSettings( nextSiteContext );
		}

		window.requestIdleCallback( () => {
			clearSelectedBlock( nextClientId );
		} );
	} catch ( e ) {
		Log.error( 'contentSectionReplaceDesign', e );
	}
};

const contentSectionReplaceContent = async ( {
	clientId,
	sectionCategory,
	pageContext,
	siteContext,
	pageTitle,
	replaceBlocks,
	block,
	setAIData = noop,
	summary = '',
	isGuest,
	sectionParams,
	pregeneratedStructure,
	shouldUpdateAnchorAndName,
} ) => {
	try {
		const template = transformBlockToTemplate( block );
		const nextBlock = await rephraseSectionBlocks( {
			section: {
				category: sectionCategory,
				template,
				summary,
			},
			pageContext,
			siteContext,
			pageTitle,
			includeContent: true,
			clientId,
			isGuest,
			sectionParams,
			pregeneratedStructure,
			shouldUpdateAnchorAndName,
			// the user's own section: keep its styling, fonts included
			keepStyles: true,
		} );
		replaceBlocks( clientId, nextBlock );

		if ( pageContext.isFrontPage && sectionCategory === 'cta' ) {
			const nextSiteContext = kubioCloneDeep( siteContext );
			set( nextSiteContext, [ 'cta', 'pattern' ], {
				category: sectionCategory,
				template: nextBlock.map( transformBlockToTemplate ),
				summary,
			} );
			setAIData( nextSiteContext, 'siteContext' );
			saveAiGeneralSettings( nextSiteContext );
		}
	} catch ( e ) {
		Log.error( 'contentSectionReplaceContent', e );
	}
};

export { contentSectionReplaceContent, contentSectionReplaceDesign };
