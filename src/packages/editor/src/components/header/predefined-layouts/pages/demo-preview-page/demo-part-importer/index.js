import {
	getBlocksWithNewRefs,
	useKubioNotices,
	useTemplateData,
	useEffectDeep,
} from '@kubio/core';
import {
	useGetGlobalSessionProp,
	useGlobalSessionProp,
} from '@kubio/editor-data';
import { findBlockByName } from '@kubio/utils';
import { parse, serialize } from '@wordpress/blocks';
import { useDebounce } from '@wordpress/compose';
import { useDispatch, useSelect } from '@wordpress/data';
import {
	memo,
	useCallback,
	useEffect,
	useMemo,
	useRef,
} from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import _ from 'lodash';
import { whatToImportValues, whereToApplyChangesValues } from '../../../config';
import {
	getPageById,
	retrievePageContent,
	retrieveTemplateAndTemplateParts,
} from '../../../store';
import { scrollToBlockId } from '../../../utils';
import { useModalPages } from '../../page-renderer/use-modal-pages';
import { useDemoPartsImport } from './use-demo-parts-import';
import { useProcessGeneralSettings } from './use-process-general-settings';
import { cleanShortcodeFromBlocks, getNewTemplateTitleAndSlug } from './utils';


const areas = [ 'header', 'footer', 'sidebar' ];
const blockNamesByArea = {
	header: 'kubio/header',
	footer: 'kubio/footer',
	sidebar: 'kubio/sidebar',
};

const toggleShowEditor = ( show ) => {
	const ownerDoc = top.document;
	if ( show ) {
		ownerDoc.defaultView.setTimeout( () => {
			ownerDoc.body.classList.add( 'kubio-iframe-holder--show' );
			ownerDoc.body.classList.remove( 'kubio-iframe-holder--hide' );
			ownerDoc.body.classList.remove( 'h-ui-disable-transitions' );
		}, 100 );
	} else {
		ownerDoc.body.classList.remove( 'kubio-iframe-holder--show' );
		ownerDoc.body.classList.add( 'kubio-iframe-holder--hide' );
		ownerDoc.body.classList.add( 'h-ui-disable-transitions' );
	}
};

let inProgressImportOutsideComponent = false;

const DemoPartImporter = memo( () => {
	const {
		isImporting,
		setIsImporting,
		demoPartThatIsImporting,
		setDemoPartThatIsImporting,
		whereToApplyChanges,
		whatToImport,
		shouldConvertGlobalColors,
	} = useDemoPartsImport();
	const { onClose = _.noop } = useModalPages();
	const {
		contentClientId,
		nrOfBlocksInsideContent,
		postType,
		postId,
		isClassicTemplate,
		pagePath,
		isFrontPageClassic,
		currentTheme,
		currentPostTitle,
	} = useSelect( ( select ) => {
		const { getBlocks, getBlockOrder } = select( 'core/block-editor' );
		const { getPage = _.noop, getTemplateId } =
			select( 'kubio/edit-site' ) || {};
		const { getEditedEntityRecord, getCurrentTheme, getEntityRecord } =
			select( 'core' );

		const siteData = getEditedEntityRecord( 'root', 'site' );
		const currentTheme = getCurrentTheme()?.stylesheet;

		const page = getPage() || {};
		const { path: pagePath } = page;
		const { postType, postId } = page?.context || {};

		const templateId = getTemplateId() || '';

		//There are some bugs with getting templateId from page context on 404/search tempalte or when changing the page from navigation
		const templateSlug = _.get( templateId.split( '//' ), '[1]' );

		const isClassicTemplate = ! templateSlug;

		const frontPageId = siteData?.page_on_front;

		const showPageOnFront = siteData.show_on_front === 'page';
		const isFrontPageClassic =
			isClassicTemplate &&
			showPageOnFront &&
			parseInt( frontPageId ) === parseInt( postId );

		const blocks = getBlocks() || [];

		const contentBlock = findBlockByName( blocks, 'core/post-content' );
		const contentClientId = contentBlock?.clientId;

		const nrOfBlocksInsideContent =
			getBlockOrder( contentClientId )?.length;

		const currentPost = getEntityRecord( 'postType', postType, postId );

		const currentPostTitle = _.get(
			currentPost,
			'title.rendered',
			'Kubio'
		);
		return {
			contentClientId,
			nrOfBlocksInsideContent,
			postType,
			postId,
			pagePath,
			isClassicTemplate,
			isFrontPageClassic,
			currentTheme,
			currentPost,
			currentPostTitle,
		};
	}, [] );

	const { saveEntityRecord, editEntityRecord } = useDispatch( 'core' );
	const {
		insertBlocks,
		replaceInnerBlocks,
		resetBlocks,
		selectBlock,
		removeBlocks,
	} = useDispatch( 'core/block-editor' );
	const { createErrorNotice } = useKubioNotices();

	const urlTemplatesMap = useGetGlobalSessionProp(
		'urlBasedTemplatesMap',
		{}
	);
	const classicTemplateSlug = urlTemplatesMap[ pagePath ];

	const scrollAtInsertTimeoutRef = useRef();
	const [ , setThirdPartyBlogImported = _.noop ] = useGlobalSessionProp(
		'thirdPartyBlockInstalled',
		false
	);
	const { onProcessGlobalDataSettings } = useProcessGeneralSettings( {
		shouldConvertGlobalColors,
		whatToImport,
		contentClientId,
		isClassicTemplate,
	} );

	const onProcessBlocksBeforeInsert = useCallback(
		( blocks, globalData ) => {
			blocks = cleanShortcodeFromBlocks( blocks );

			blocks = onProcessGlobalDataSettings( blocks, globalData );

			blocks = getBlocksWithNewRefs( blocks );

			return blocks;
		},
		[ onProcessGlobalDataSettings ]
	);

	const onShowEditor = useDebounce(
		useCallback( ( clientIdToScroll ) => {
			clearTimeout( scrollAtInsertTimeoutRef.current );

			toggleShowEditor( true );

			scrollAtInsertTimeoutRef.current = setTimeout( () => {
				scrollToBlockId( clientIdToScroll );
			}, 100 );
		}, [] ),
		100
	);

	//Cleanup timeouts at unmount
	useEffect( () => {
		return () => {
			clearTimeout( scrollAtInsertTimeoutRef.current );
		};
	}, [] );

	const onStopImporting = useCallback( () => {
		setDemoPartThatIsImporting( null );
		setIsImporting( false );
	}, [ setDemoPartThatIsImporting, setIsImporting ] );

	const {
		templatePartIsUsedOnMultipleTemplates: headerIsUsedOnMultiplePages,
		templatePartIsFoundOnPage: headerIsFoundOnPage,
		refreshPage,
		templateIsUsedOnMultiplePages,
	} = useTemplateData( 'header' );

	const {
		templatePartIsUsedOnMultipleTemplates: footerIsUsedOnMultiplePages,
		templatePartIsFoundOnPage: footerIsFoundOnPage,
	} = useTemplateData( 'footer' );

	const {
		templatePartIsUsedOnMultipleTemplates: sidebarIsUsedOnMultiplePages,
		templatePartIsFoundOnPage: sidebarIsFoundOnPage,
	} = useTemplateData( 'sidebar' );

	const templatePartIsUsedOnMultiplePagesPerArea = useMemo( () => {
		return {
			header: headerIsUsedOnMultiplePages,
			footer: footerIsUsedOnMultiplePages,
			sidebar: sidebarIsUsedOnMultiplePages,
		};
	}, [
		headerIsUsedOnMultiplePages,
		footerIsUsedOnMultiplePages,
		sidebarIsUsedOnMultiplePages,
	] );

	const templatePartIsFoundOnPagePerArea = useMemo( () => {
		return {
			header: headerIsFoundOnPage,
			footer: footerIsFoundOnPage,
			sidebar: sidebarIsFoundOnPage,
		};
	}, [ headerIsFoundOnPage, footerIsFoundOnPage, sidebarIsFoundOnPage ] );

	const { getBlocks } = useSelect( ( select ) => {
		const { getBlocks: _getBlocks } = select( 'core/block-editor' );
		const { getEntityRecords } = select( 'core' );
		return {
			getBlocks: _getBlocks,
			getEntityRecords,
		};
	} );
	const onBeforeImport = useCallback( () => {
		setIsImporting( true );
		onClose();
		toggleShowEditor( false );
	}, [ setIsImporting, onClose ] );

	const updateTemplatePartsSlugsInsideTemplate = useCallback(
		( { templatePartName, templateBlocks, newSlug, newTheme } ) => {
			const templatePartToReplace = findBlockByName(
				templateBlocks,
				templatePartName
			);
			if ( templatePartToReplace ) {
				templatePartToReplace.attributes.slug = newSlug;
				templatePartToReplace.attributes.theme = newTheme;
			}
		},
		[]
	);

	const updateTemplatePartBlock = useCallback(
		async ( templatePartBlocks, area, templateBlocks ) => {
			const blocks = getBlocks();

			const blockName = blockNamesByArea[ area ];
			const currentBlock = findBlockByName( blocks, blockName );
			const clientId = currentBlock?.clientId;
			if ( ! clientId ) {
				return;
			}
			await replaceInnerBlocks( clientId, templatePartBlocks );
			const newSlug = currentBlock?.attributes?.slug;
			const newTheme = currentTheme;
			updateTemplatePartsSlugsInsideTemplate( {
				templateBlocks,
				templatePartName: blockName,
				newSlug,
				newTheme,
			} );
		},
		[
			getBlocks,
			replaceInnerBlocks,
			currentTheme,
			updateTemplatePartsSlugsInsideTemplate,
		]
	);

	const onCreateNewTemplatePart = useCallback(
		async ( templatePartBlocks, area, templateBlocks ) => {
			const title = `${ currentPostTitle } ${ area }`;

			const record = {
				title,
				slug: title,
				area,
				kubio_template_source: 'kubio-custom',
				content: serialize( templatePartBlocks ),
			};

			const newTemplatePart = await saveEntityRecord(
				'postType',
				'wp_template_part',
				record
			);

			const blockName = blockNamesByArea[ area ];

			const newTemplatePartSlug = newTemplatePart?.slug;
			const newTemplatePartTheme = newTemplatePart?.theme;
			if ( ! newTemplatePartSlug || ! newTemplatePartTheme ) {
				return;
			}
			const newSlug = newTemplatePartSlug;
			const newTheme = newTemplatePartTheme;
			updateTemplatePartsSlugsInsideTemplate( {
				templateBlocks,
				templatePartName: blockName,
				newSlug,
				newTheme,
			} );
		},
		[
			currentPostTitle,
			saveEntityRecord,
			updateTemplatePartsSlugsInsideTemplate,
		]
	);

	const onCreateTemplate = useCallback(
		async ( templateBlocks ) => {
			const { title, slug, assignTemplateToPage } =
				getNewTemplateTitleAndSlug( {
					isFrontPageClassic,
					isClassicTemplate,
					classicTemplateSlug,
					postType,
					currentPostTitle,
				} );

			//if the template is a kubio system template dont add kubio custom source
			const templateSource = assignTemplateToPage
				? 'kubio-custom'
				: 'kubio';
			const record = {
				title,
				slug,
				kubio_template_source: templateSource,
				content: serialize( templateBlocks ),
			};

			const newTemplate = await saveEntityRecord(
				'postType',
				'wp_template',
				record
			);

			if ( assignTemplateToPage ) {
				await editEntityRecord( 'postType', postType, postId, {
					template: newTemplate?.slug,
				} );
			}

			//remove the import blog popups
			setThirdPartyBlogImported( true );

			await refreshPage( newTemplate );
			return newTemplate;
		},
		[
			isFrontPageClassic,
			isClassicTemplate,
			classicTemplateSlug,
			postType,
			currentPostTitle,
			saveEntityRecord,
			setThirdPartyBlogImported,
			refreshPage,
			editEntityRecord,
			postId,
		]
	);

	/**
	 * Used to update the current template and change the content in the template parts directly. Do not create new template
	 * parts
	 *
	 * @type {(function(*=): Promise<void>)|*}
	 */
	const onUpdateTemplateForAllPages = useCallback(
		async ( { templateBlocks, templateParts, globalData } ) => {
			const blocks = getBlocks();

			const blocksByArea = {};
			areas.forEach( ( area ) => {
				const blockName = blockNamesByArea[ area ];
				blocksByArea[ area ] = findBlockByName( blocks, blockName );
			} );

			await Promise.all(
				templateParts.map( async ( { area, content } ) => {
					const templatePartBlocks = onProcessBlocksBeforeInsert(
						parse( content ),
						globalData
					);
					const clientId = blocksByArea[ area ]?.clientId;
					if ( ! clientId ) {
						await onCreateNewTemplatePart(
							templatePartBlocks,
							area,
							templateBlocks
						);
						return;
					}
					await replaceInnerBlocks( clientId, templatePartBlocks );
				} )
			);
			if ( ! _.isEmpty( templateParts ) ) {
				const templatePartBlocks = Object.values( blocksByArea );
				const templatePartsNamesToUpdate = templateParts.map(
					( { area } ) => {
						return blockNamesByArea[ area ];
					}
				);
				templatePartBlocks.forEach( ( templatePartBlock ) => {
					if ( ! templatePartBlock ) {
						return;
					}
					const templatePartName = templatePartBlock?.name;
					if (
						! templatePartsNamesToUpdate.includes(
							templatePartName
						)
					) {
						return;
					}
					const newSlug = templatePartBlock?.attributes?.slug;
					const newTheme = currentTheme;
					updateTemplatePartsSlugsInsideTemplate( {
						templateBlocks,
						templatePartName,
						newSlug,
						newTheme,
					} );
				} );
			}

			if ( isClassicTemplate ) {
				await onCreateTemplate( templateBlocks );
			} else {
				await resetBlocks( templateBlocks );
			}

			onShowEditor();
		},
		[
			getBlocks,
			isClassicTemplate,
			onShowEditor,
			onProcessBlocksBeforeInsert,
			replaceInnerBlocks,
			onCreateNewTemplatePart,
			currentTheme,
			updateTemplatePartsSlugsInsideTemplate,
			onCreateTemplate,
			resetBlocks,
		]
	);

	const onUpdateTemplateAndCreateTemplatePartsPerNeed = useCallback(
		async ( { templateBlocks, templateParts, globalData } ) => {
			await Promise.all(
				templateParts.map( async ( { area, content } ) => {
					const templatePartBlocks = onProcessBlocksBeforeInsert(
						parse( content ),
						globalData
					);
					if (
						templatePartIsUsedOnMultiplePagesPerArea[ area ] ||
						! templatePartIsFoundOnPagePerArea[ area ]
					) {
						await onCreateNewTemplatePart(
							templatePartBlocks,
							area,
							templateBlocks
						);
					} else {
						await updateTemplatePartBlock(
							templatePartBlocks,
							area,
							templateBlocks
						);
					}
				} )
			);
			await resetBlocks( templateBlocks );
		},
		[
			resetBlocks,
			onProcessBlocksBeforeInsert,
			templatePartIsUsedOnMultiplePagesPerArea,
			templatePartIsFoundOnPagePerArea,
			onCreateNewTemplatePart,
			updateTemplatePartBlock,
		]
	);

	const onCreateNewTemplateAndTemplateParts = useCallback(
		async ( { templateBlocks, templateParts, globalData } ) => {
			await Promise.all(
				templateParts.map( async ( { area, content } ) => {
					const templatePartBlocks = onProcessBlocksBeforeInsert(
						parse( content ),
						globalData
					);
					await onCreateNewTemplatePart(
						templatePartBlocks,
						area,
						templateBlocks
					);
				} )
			);
			await onCreateTemplate( templateBlocks );
		},
		[
			onCreateNewTemplatePart,
			onCreateTemplate,
			onProcessBlocksBeforeInsert,
		]
	);
	/**
	 * Update the current template. If a template part is used on multiple templates create a new one. If not update the current one
	 */
	const onUpdateTemplateOnlyForThisPage = useCallback(
		async ( { templateBlocks, templateParts, globalData } ) => {
			const shouldCreateNewTemplate =
				templateIsUsedOnMultiplePages || isClassicTemplate;
			//create new template for inner page
			if ( shouldCreateNewTemplate ) {
				await onCreateNewTemplateAndTemplateParts( {
					templateBlocks,
					templateParts,
					globalData,
				} );
			} else {
				await onUpdateTemplateAndCreateTemplatePartsPerNeed( {
					templateBlocks,
					templateParts,
					globalData,
				} );
			}

			//remove any third party blogs notices
			setThirdPartyBlogImported( true );

			onShowEditor();
		},
		[
			templateIsUsedOnMultiplePages,
			isClassicTemplate,
			setThirdPartyBlogImported,
			onShowEditor,
			onCreateNewTemplateAndTemplateParts,
			onUpdateTemplateAndCreateTemplatePartsPerNeed,
		]
	);

	/**
	 * Decides what to import for the template type. To create a new template and template parts or replace the current ones
	 */
	const onReplaceTemplate = useCallback(
		async ( { templateBlocks, templateParts, globalData } ) => {
			let whereToApplyChangesLocal = whereToApplyChanges;

			//for any type of post type: wp_template, post, etc... we replace the template content.
			if ( postType && postType !== 'page' && ! isClassicTemplate ) {
				whereToApplyChangesLocal = whereToApplyChangesValues.allPages;
			}
			const changesOnlyForThisPage =
				whereToApplyChangesValues.onlyThisPage ===
				whereToApplyChangesLocal;
			const changesForAllPages =
				whereToApplyChangesValues.allPages === whereToApplyChangesLocal;

			if ( changesOnlyForThisPage ) {
				await onUpdateTemplateOnlyForThisPage( {
					templateBlocks,
					templateParts,
					globalData,
				} );
			}

			if ( changesForAllPages ) {
				//onUpdateTemplateForAllPages
				await onUpdateTemplateAndCreateTemplatePartsPerNeed( {
					templateBlocks,
					templateParts,
					globalData,
				} );
			}
		},
		[
			isClassicTemplate,
			postType,
			whereToApplyChanges,
			onUpdateTemplateAndCreateTemplatePartsPerNeed,
			onUpdateTemplateOnlyForThisPage,
		]
	);

	const onAppendTemplate = useCallback(
		async ( { templateBlocks, templateParts, globalData } ) => {
			const currentBlocks = getBlocks();

			const contentBlockToInsert = templateBlocks[ 1 ];
			let headerBlockIndex;
			let footerBlockIndex;

			currentBlocks.forEach( ( block, index ) => {
				if (
					block.name === 'kubio/header' ||
					( block.name === 'core/template-part' &&
						block?.area === 'header' )
				) {
					headerBlockIndex = index;
				}
				if (
					block.name === 'kubio/footer' ||
					( block.name === 'core/template-part' &&
						block?.area === 'footer' )
				) {
					footerBlockIndex = index;
				}
			} );
			let newTemplateBlocks = [];

			newTemplateBlocks = newTemplateBlocks.concat(
				currentBlocks.slice( 0, headerBlockIndex + 1 )
			);

			newTemplateBlocks.push( contentBlockToInsert );

			newTemplateBlocks = newTemplateBlocks.concat(
				currentBlocks.slice( footerBlockIndex )
			);

			//don't add the header and footer
			const newTemplateParts = templateParts.filter( ( { area } ) => {
				return ! [ 'footer', 'header' ].includes( area );
			} );

			onUpdateTemplateForAllPages( {
				templateBlocks: newTemplateBlocks,
				templateParts: newTemplateParts,
				globalData,
			} );

			onShowEditor();
		},
		[ getBlocks, onShowEditor, onUpdateTemplateForAllPages ]
	);

	const onImportTemplate = useCallback(
		async ( templateId ) => {
			let importOnlyContent = whatToImport === whatToImportValues.content;

			//When we are importing a classic template. We need to create import with header/footer
			if ( isClassicTemplate ) {
				importOnlyContent = false;
			}

			const { template, templateParts, globalData } =
				await retrieveTemplateAndTemplateParts( templateId );
			if ( ! template ) {
				onStopImporting();
				return;
			}

			const templateBlocks = onProcessBlocksBeforeInsert(
				parse( template ),
				globalData
			);

			if ( importOnlyContent ) {
				await onAppendTemplate( {
					templateBlocks,
					templateParts,
					globalData,
				} );

				//full template
			} else {
				await onReplaceTemplate( {
					templateBlocks,
					templateParts,
					globalData,
				} );
			}
		},
		[
			whatToImport,
			isClassicTemplate,
			onBeforeImport,
			onProcessBlocksBeforeInsert,
			onStopImporting,
			onAppendTemplate,
			onReplaceTemplate,
		]
	);
	/**
	 * Used to the page type to append the content at the end. No changes are made to the template or template parts
	 */
	const appendPageContent = useCallback(
		async ( { pageBlocks, globalData } ) => {
			const firstBlockClientId = _.get( pageBlocks, [ 0, 'clientId' ] );
			await insertBlocks(
				pageBlocks,
				nrOfBlocksInsideContent,
				contentClientId,
				false
			);

			onShowEditor( firstBlockClientId );
		},
		[ insertBlocks, nrOfBlocksInsideContent, contentClientId, onShowEditor ]
	);
	/**
	 * Used to the page type to replace the page content and update the template and template parts
	 */
	const onImportPageContentAndTemplate = useCallback(
		async ( { pageBlocks, pageId } ) => {
			if ( isClassicTemplate ) {
				//This is needed for 3rd party non fse blocks to remove content
				await resetBlocks( [] );
			}
			await replaceInnerBlocks( contentClientId, pageBlocks );

			const pageData = getPageById( pageId );
			const templateId = pageData?.templateId;

			await onImportTemplate( templateId );

			onShowEditor();
		},
		[
			isClassicTemplate,
			replaceInnerBlocks,
			contentClientId,
			onImportTemplate,
			onShowEditor,
			resetBlocks,
		]
	);

	/**
	 * Decides what to import for the page type. To only append the content or to also update the template of the page
	 */
	const onImportPage = useCallback(
		async ( pageId ) => {
			const importOnlyContent =
				whatToImport === whatToImportValues.content;
			const importContentAndTemplates =
				whatToImport === whatToImportValues.wholePage;

			const { page, globalData } = await retrievePageContent(
				pageId,
				false
			);
			if ( ! page ) {
				onStopImporting();
				return;
			}
			const pageBlocks = onProcessBlocksBeforeInsert(
				parse( page ),
				globalData
			);

			if ( importOnlyContent ) {
				await appendPageContent( {
					pageBlocks,
					globalData,
					pageId,
				} );
			}
			if ( importContentAndTemplates ) {
				await onImportPageContentAndTemplate( {
					pageBlocks,
					globalData,
					pageId,
				} );
			}
		},
		[
			whatToImport,
			onProcessBlocksBeforeInsert,
			onStopImporting,
			appendPageContent,
			onImportPageContentAndTemplate,
		]
	);

	/**
	 * 	Top import function to says if it should import a page or a template
	 */
	const onImport = useCallback( async () => {
		if ( ! demoPartThatIsImporting || isImporting || inProgressImportOutsideComponent) {
			return;
		}
		inProgressImportOutsideComponent = true;
		const isPage = demoPartThatIsImporting?.type === 'page';
		const isTemplate = demoPartThatIsImporting?.type === 'template';
		const id = demoPartThatIsImporting?.id;
		if ( ! id ) {
			return;
		}
		try {
			onBeforeImport();
			if ( isPage ) {
				await onImportPage( id );
			}
			if ( isTemplate ) {
				await onImportTemplate( id );
			}
		} catch ( e ) {
			console.error( e );
			createErrorNotice(
				__(
					'Could not import content. Please try again later',
					'kubio'
				)
			);
		} finally {
			inProgressImportOutsideComponent = false;
			onShowEditor();
		}
	}, [
		demoPartThatIsImporting,
		isImporting,
		onBeforeImport,
		onImportPage,
		onImportTemplate,
		createErrorNotice,
		onShowEditor,
	] );



	useEffectDeep( () => {
		onImport();
	}, [ demoPartThatIsImporting ] );

	return <></>;
} );

export * from './use-demo-parts-import';
export { DemoPartImporter };
