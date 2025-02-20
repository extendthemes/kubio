import { getNamesOfBlocks } from '@kubio/block-library';
import _, { castArray, cloneDeep, get, isEmpty, transform } from 'lodash';
import {
	generateSectionBlocks,
	updateBlocksAfterAiGeneratedContent,
} from '..//utils/generate-ai-blocks';
import { transformTemplateToBlocks } from '../utils/transform-template-to-block';
// eslint-disable-next-line @wordpress/no-unsafe-wp-apis
import { __unstableSerializeAndClean, parse } from '@wordpress/blocks';
import { dispatch, select } from '@wordpress/data';
import { Log } from '@kubio/log';
import { transformBlockToTemplate } from '@kubio/utils';
import { applyFilters } from '@wordpress/hooks';

const { NAVIGATION, HERO } = getNamesOfBlocks();

export const getInnerHeaderEntity = () => {
	const { getEntityRecords } = select( 'core' );

	const innerHeaderTemplates =
		getEntityRecords( 'postType', 'wp_template_part', {
			per_page: -1,
		} ) || [];

	const innerHeaderTemplate = innerHeaderTemplates.find(
		( { kubio_template_source: source, slug } ) =>
			source === 'kubio' &&
			[ 'header', '', 'kubio-header' ].includes( slug )
	);

	return innerHeaderTemplate || null;
};

export const getInnerHeaderBlocks = ( toTemplate = false ) => {
	const innerHeaderEntity = getInnerHeaderEntity();

	if ( ! innerHeaderEntity ) {
		Log.error( 'Inner header not found' );
		return [];
	}

	let blocks = [];

	try {
		blocks = parse( get( innerHeaderEntity, [ 'content', 'raw' ] ), '' );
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
	pageContext
) => {
	let blocks = [];

	const innerHeaderEntity = getInnerHeaderEntity();

	if ( ! innerHeaderEntity ) {
		return;
	}
	const innerHeaderTemplateChildren = _.get( blockTemplates, '2', [] );

	const navigation = cloneDeep(
		innerHeaderTemplateChildren.find(
			( section ) => section[ 0 ] === NAVIGATION
		)
	);
	let hero = cloneDeep(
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
