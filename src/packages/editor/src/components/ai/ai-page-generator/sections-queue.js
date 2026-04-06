import { sectionCategoryToLabel } from '@kubio/block-patterns';
import { Log } from '@kubio/log';
import {
	getBackendData,
	transformTemplateToBlock,
	kubioCloneDeep,
} from '@kubio/utils';
import { cloneBlock } from '@wordpress/blocks';
import { __, sprintf } from '@wordpress/i18n';
import { chunk, cloneDeep, get, set } from 'lodash';
import shortid from 'shortid';
import {
	generateSectionBlocks,
	getNextSectionNameAndId,
} from '../utils/generate-ai-blocks';

const promiseWait = ( duration ) => {
	return new Promise( ( resolve ) => {
		setTimeout( resolve, duration );
	} );
};

const makeSectionGeneratingText = ( section = '' ) => {
	return sprintf(
		// translators: %s section name
		__( 'Generating "%s" section', 'kubio' ),
		sectionCategoryToLabel( section )
	);
};

const sectionStatus = {
	NONE: null,
	GENERATING: 'generating',
	GENERATED: 'generated',
};

const duplicatedCategories = [ 'cta', 'website-main-cta-section' ];

export class SectionsQueue {
	insertBlocks;

	queue = [];
	insertedSections = [];
	queuedSections = new Map();
	preCreatedSections = {};

	pageTitle;
	siteContext;
	pageContext;

	constructor(
		insertContentBlocks,
		pageTitle,
		siteContext,
		pageContext,
		notify
	) {
		this.pageTitle = pageTitle;
		this.siteContext = siteContext;
		this.pageContext = pageContext;
		this.notify = notify;

		this.insertBlocks = insertContentBlocks;
	}

	initialize( sections ) {
		for ( const section of sections ) {
			let slug = section.slug;
			const id = shortid.generate();

			// create a unique slug for non CTA sections as they can be repeated
			if ( ! duplicatedCategories.includes( section.category ) ) {
				slug = `${ section.slug }::${ id }`;
			}

			this.queuedSections.set( slug, {
				id,
				itemSlug: section.slug,
				category: section.category,
				section,
				inserted: false,
				blocks: null,
				status: sectionStatus.NONE,
			} );

			this.queue.push( slug );
		}
	}

	async generateSection( slug ) {
		const sectionItem = this.queuedSections.get( slug );

		const preCreatedTemplate =
			this.preCreatedSections[ sectionItem.category ];

		if ( preCreatedTemplate ) {
			sectionItem.status = sectionStatus.GENERATING;
			this.logInfo(
				sprintf(
					'Section was pre-created - %1$s ( %2$s )',
					sectionItem.itemSlug,
					sectionItem.id
				)
			);
			sectionItem.blocks = preCreatedTemplate.map(
				transformTemplateToBlock
			);
			sectionItem.status = sectionStatus.GENERATED;
			return;
		}

		if ( sectionItem.status !== sectionStatus.NONE ) {
			return;
		}

		try {
			this.logInfo(
				sprintf(
					'Start generating - %1$s ( %2$s )',
					sectionItem.itemSlug,
					sectionItem.id
				)
			);

			this.queuedSections.set( slug, {
				...sectionItem,
				status: sectionStatus.GENERATING,
			} );

			const [ blocks ] = await generateSectionBlocks( {
				section: sectionItem.section,
				pageTitle: this.pageTitle,
				siteContext: this.siteContext,
				pageContext: this.pageContext,
				generateAnchorAndName: false,
			} );

			this.queuedSections.set( slug, {
				...sectionItem,
				blocks,
				status: sectionStatus.GENERATED,
			} );
		} catch ( e ) {
			// if there was an error in generating the section, remove it from the list
			const sectionIndexes = this.queue
				.map( ( item, index ) => ( item === slug ? index : -1 ) )
				.filter( ( index ) => index >= 0 );
			sectionIndexes.forEach( ( index ) =>
				this.queue.splice( index, 1 )
			);

			this.logError(
				'Kubio AI section generation error',
				e,
				sectionItem.section
			);
		}
	}

	async generate( isFrontPage, preCreatedSectionsTemplates = {} ) {
		if ( isFrontPage ) {
			this.notify( __( 'Preparing page content', 'kubio' ) );
		}

		this.preCreatedSections = preCreatedSectionsTemplates;
		const chunkSize = getBackendData( 'kubioAIParallelCalls', 3 );
		const chunks = chunk( this.queue, chunkSize );

		for ( const items of chunks ) {
			await this.executeChunk( items, isFrontPage );
		}
	}

	async executeChunk( items, isFrontPage ) {
		await promiseWait( isFrontPage ? 1000 : 0 );
		await Promise.allSettled(
			items.map( ( item, index ) => this.generateSection( item, index ) )
		);
	}

	getInsertedSections() {
		return this.insertedSections;
	}

	async insert() {
		const slug = this.queue[ 0 ];

		const item = this.queuedSections.get( slug );

		this.notify( makeSectionGeneratingText( item.category ) );

		// if there still are sections in the generating phase wait a bit and try again
		if ( item.status !== sectionStatus.GENERATED ) {
			await promiseWait( 200 );
			return await this.insert();
		}

		const insertedSection = {
			...item,
			blocks: item.blocks.map( ( block ) => {
				const nextBlock = cloneBlock( kubioCloneDeep( block ) );
				const category = get(
					block,
					'attributes.kubioAI.meta.category',
					'section'
				);
				const labelBase = sectionCategoryToLabel( category );
				const { name, anchor } = getNextSectionNameAndId( labelBase );
				set( nextBlock, 'attributes.anchor', anchor );
				set( nextBlock, 'attributes.attrs.name', name );

				return nextBlock;
			} ),
		};

		this.insertedSections.push( insertedSection );

		// this part should remain isolated as it might change in the future
		this.queue.shift();
		this.logInfo(
			sprintf( 'Inserted - %1$s ( %2$s )', item.itemSlug, item.id )
		);
		await this.insertBlocks( insertedSection.blocks );

		if ( this.queue.length ) {
			await promiseWait( 500 );
			return await this.insert();
		}
	}

	logInfo( message, ...args ) {
		Log.info( `[SectionsQueue] ${ message }`, ...args );
	}

	logError( message, ...args ) {
		Log.error( `[SectionsQueue] ${ message }`, ...args );
	}
}

export { makeSectionGeneratingText };
