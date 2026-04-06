import { getNamesOfBlocks } from '@kubio/block-library';
import _, { castArray, cloneDeep, get, isEmpty, transform } from 'lodash';
import {
	generateSectionBlocks,
	updateBlocksAfterAiGeneratedContent,
} from '..//utils/generate-ai-blocks';
import { transformTemplateToBlocks } from '../utils/transform-template-to-block';
// eslint-disable-next-line @wordpress/no-unsafe-wp-apis
import { __unstableSerializeAndClean, parse } from '@wordpress/blocks';
import { dispatch, select, resolveSelect } from '@wordpress/data';
import { Log } from '@kubio/log';
import { transformBlockToTemplate, kubioCloneDeep } from '@kubio/utils';
import { applyFilters } from '@wordpress/hooks';

const { NAVIGATION, HERO } = getNamesOfBlocks();

export const getInnerHeaderEntity = async () => {
	const { getEntityRecords } = resolveSelect( 'core' );

	const innerHeaderTemplates =
		( await getEntityRecords( 'postType', 'wp_template_part', {
			per_page: -1,
		} ) ) || [];

	const innerHeaderTemplate = innerHeaderTemplates.find(
		( { kubio_template_source: source, slug } ) =>
			source === 'kubio' &&
			[ 'header', '', 'kubio-header' ].includes( slug )
	);

	return innerHeaderTemplate || null;
};

export const getInnerHeaderBlocks = async ( toTemplate = false ) => {
	const innerHeaderEntity = await getInnerHeaderEntity();

	if ( ! innerHeaderEntity ) {
		Log.error( 'Inner header not found' );
		return [];
	}

	let blocks = [];

	try {
		blocks = parse( get( innerHeaderEntity, [ 'content', 'raw' ] ) );
	} catch ( e ) {
		Log.error( 'Inner header content not ok', e );
	}

	if ( toTemplate ) {
		return blocks.map( transformBlockToTemplate );
	}

	return blocks;
};

export const setInnerHeader = async (
	blockTemplates,
	pageTitle,
	siteContext,
	pageContext,
	isGuest = false,
	sectionParams = null,
	pregeneratedStructure = null,
	shouldUpdateAnchorAndName = true
) => {
	let blocks = [];

	const innerHeaderEntity = await getInnerHeaderEntity();

	if ( ! innerHeaderEntity ) {
		return;
	}
	const innerHeaderTemplateChildren = _.get( blockTemplates, '2', [] );

	const navigation = kubioCloneDeep(
		innerHeaderTemplateChildren.find(
			( section ) => section[ 0 ] === NAVIGATION
		)
	);
	let hero = kubioCloneDeep(
		innerHeaderTemplateChildren.find( ( section ) => section[ 0 ] === HERO )
	);

	if ( navigation ) {
		blocks = updateBlocksAfterAiGeneratedContent(
			blocks.concat(
				castArray( transformTemplateToBlocks( navigation ) )
			),
			siteContext,
			pageContext
		);
	}

	if ( hero ) {
		hero = applyFilters(
			'kubio.ai.generateSectionBlocks.beforeBlockGenerated',
			hero
		);
		const [ heroBlock ] = await generateSectionBlocks( {
			section: {
				category: 'hero',
				template: hero,
			},
			pageTitle,
			siteContext,
			pageContext,
			pregeneratedStructure,
			isGuest,
			sectionParams,
			shouldUpdateAnchorAndName,
		} );
		blocks = blocks.concat( castArray( heroBlock ) );
	}

	if ( isEmpty( blocks ) ) {
		return;
	}

	const edits = {
		blocks,
		content: ( { blocks: blocksForSerialization = [] } ) =>
			__unstableSerializeAndClean( blocksForSerialization ),
	};

	const { editEntityRecord } = dispatch( 'core' );

	editEntityRecord(
		'postType',
		'wp_template_part',
		innerHeaderEntity.id,
		edits
	);
};
