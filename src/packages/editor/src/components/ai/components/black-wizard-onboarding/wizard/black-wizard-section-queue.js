import { sectionCategoryToLabel } from '@kubio/block-patterns';
import { Log } from '@kubio/log';
import { getBackendData, sleep, transformTemplateToBlock } from '@kubio/utils';
import { __, sprintf } from '@wordpress/i18n';
import { chunk, cloneDeep, get, set } from 'lodash';
import shortid from 'shortid';

const makeSectionGeneratingText = ( section = '' ) => {
	return sprintf(
		// translators: %s section name
		__( 'Tailoring "%s" section', 'kubio' ),
		sectionCategoryToLabel( section )
	);
};

const sectionStatus = {
	NONE: null,
	GENERATING: 'generating',
	GENERATED: 'generated',
};

const duplicatedCategories = [ 'cta', 'website-main-cta-section' ];

export class BlackWizardSectionsQueue {
	generateFunction;
	queue = [];
	insertedSections = [];
	queuedSections = new Map();
	customNotifier;
	ownerDocument;
	showAnimation = true;
	generateFunctionExtraParams = {};

	constructor( {
		generateFunction,
		ownerDocument,
		notify,
		sections,
		customNotifier,
		generateFunctionExtraParams = {},
		showAnimation = true,
	} ) {
		this.notify = notify;
		this.ownerDocument = ownerDocument;

		this.generateFunction = generateFunction;

		this.showAnimation = showAnimation;	this.customNotifier = customNotifier;
		this.generateFunctionExtraParams = generateFunctionExtraParams;		this.initialize( sections );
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
				block: section.block,
				inserted: false,
				status: sectionStatus.NONE,
				isHeader: section.isHeader,
				contentIndex: section.contentIndex,
				isVisible: false,
			} );

			this.queue.push( slug );
		}
	}

	async start() {
		this.hideSections();
		this.generate();
		await this.showGeneratedSectionsInOrder();
		this.removeStyleNode();
	}

	hideSections() {
		this.updateHideSectionStyle();
	}

	getStyleNode() {
		let nodeStyle = this.ownerDocument.querySelector(
			'style[data-black-wizard-sections-style]'
		);
		if ( ! nodeStyle ) {
			nodeStyle = document.createElement( 'style' );
			nodeStyle.setAttribute( 'data-black-wizard-sections-style', true );
			this.ownerDocument.head.append( nodeStyle );
		}

		return nodeStyle;
	}
	removeStyleNode() {
		const nodeStyle = this.getStyleNode();
		if ( ! nodeStyle ) {
			return;
		}
		nodeStyle?.parentNode?.removeChild?.( nodeStyle );
	}

	updateHideSectionStyle() {
		const selectorsToShow = [];
		let style = ' ';

		this.queuedSections.forEach( ( section ) => {
			if ( ! section.isVisible ) {
				return;
			}
			const isHeader = section.isHeader;
			if ( isHeader ) {
				selectorsToShow.push(
					'[data-type="kubio/header"]:not(#extra-1)'
				);
				return;
			}
			const contentIndex = section.contentIndex;
			selectorsToShow.push(
				`[data-type="core/post-content"]:not(#extra-1) [data-type="kubio/section"]:nth-child(${
					contentIndex + 1
				})`
			);
		} );
		style += selectorsToShow.join( ',' ) + ' { opacity: 1 !important;}';

		const nodeStyle = this.getStyleNode();
		nodeStyle.innerHTML = style;
	}

	async generateSection( slug ) {
		const sectionItem = this.queuedSections.get( slug );

		if ( sectionItem.status !== sectionStatus.NONE ) {
			return;
		}

		try {
			this.logInfo(
				sprintf(
					'Start tailoring - %1$s ( %2$s )',
					sectionItem.itemSlug,
					sectionItem.id
				)
			);

			this.queuedSections.set( slug, {
				...sectionItem,
				status: sectionStatus.GENERATING,
			} );

			await this.generateFunction( {
				block: sectionItem.block,
				...this.generateFunctionExtraParams,
			} );

			this.queuedSections.set( slug, {
				...sectionItem,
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

	async generate( isFrontPage ) {
		if ( isFrontPage ) {
			this.notify( __( 'Preparing page content', 'kubio' ) );
		}

		//generate header before the rest
		const firstItem = this.queue[ 0 ];
		const remainingQueueItems = this.queue.slice( 1 );
		await this.executeChunk( [ firstItem ] );

		const chunkSize = 4; // getBackendData( 'kubioAIParallelCalls', 3 );
		const chunks = chunk( remainingQueueItems, chunkSize );

		for ( const items of chunks ) {
			await this.executeChunk( items );
		}
	}

	async executeChunk( items ) {
		await Promise.allSettled(
			items.map( ( item, index ) => this.generateSection( item, index ) )
		);
		if ( this.showAnimation ) {
			await sleep( 1000 );
		}
	}

	getInsertedSections() {
		return this.insertedSections;
	}

	async showGeneratedSectionsInOrder() {
		const slug = this.queue[ 0 ];

		const item = this.queuedSections.get( slug );

	if ( this.showAnimation ) {
		const notice = this.customNotifier && this.customNotifier( item );
		this.notify(
			notice ? notice : makeSectionGeneratingText( item.category )
		);
		//	this.notify( makeSectionGeneratingText( item.category ) );
		} else {
			this.notify( 'Tailoring content sections' );
		}		// if there still are sections in the generating phase wait a bit and try again
		if ( item.status !== sectionStatus.GENERATED ) {
			await sleep( 200 );
			return await this.showGeneratedSectionsInOrder();
		}

		// this part should remain isolated as it might change in the future
		this.queue.shift();
		this.logInfo(
			sprintf( 'Inserted - %1$s ( %2$s )', item.itemSlug, item.id )
		);
		if ( this.showAnimation ) {
			await this.showSection( slug, item );

			await sleep( 700 );
		}
		if ( this.queue.length ) {
			return await this.showGeneratedSectionsInOrder();
		}
	}

	async showSection( slug, item ) {
		this.queuedSections.set( slug, {
			...item,
			isVisible: true,
		} );

		const isHeader = item.isHeader;
		const contentIndex = item.contentIndex;
		const selector = isHeader
			? '[data-type="kubio/header"]'
			: `[data-type="core/post-content"] [data-type="kubio/section"]:nth-child(${
					contentIndex + 1
			  })`;

		const node = this.ownerDocument.querySelector( selector );
		if ( node ) {
			node.scrollIntoView( {
				behavior: 'smooth',
				block: 'center',
			} );
		}
		await sleep( 500 );
		this.updateHideSectionStyle();
	}

	logInfo( message, ...args ) {
		Log.info( `[SectionsQueue] ${ message }`, ...args );
	}

	logError( message, ...args ) {
		Log.error( `[SectionsQueue] ${ message }`, ...args );
	}
}

export { makeSectionGeneratingText };
