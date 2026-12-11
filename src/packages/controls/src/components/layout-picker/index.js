import { STORE_KEY } from '@kubio/constants';
import { createBlockWithDataHelper, isKubioEditor } from '@kubio/core';
import { KubioAI } from '@kubio/icons';
import { columnWidth } from '@kubio/style-manager';
import {
	refreshBlockStyleRefs,
	slugify,
	useOpenSectionTemplateGallery,
} from '@kubio/utils';
import { store as blockEditorStore } from '@wordpress/block-editor';
import { createBlock, parse } from '@wordpress/blocks';
import { Button, Icon } from '@wordpress/components';
import {
	compose,
	createHigherOrderComponent,
	// eslint-disable-next-line @wordpress/no-unsafe-wp-apis
	__experimentalUseDropZone as useDropZone,
} from '@wordpress/compose';
import { useEntityBlockEditor } from '@wordpress/core-data';
import { useDispatch, useSelect } from '@wordpress/data';
import {
	Fragment,
	memo,
	useCallback,
	useEffect,
	useRef,
	useState,
} from '@wordpress/element';
import { applyFilters } from '@wordpress/hooks';
import { __, sprintf } from '@wordpress/i18n';
import { addQueryArgs } from '@wordpress/url';
import classNames from 'classnames';
import _ from 'lodash';
import { HeroTemplatesList, TemplatesList } from './templates-list';

import { close } from '@wordpress/icons';
const { ColumnWidthTypes } = columnWidth;

const getPercentageColumn = ( percentage ) => {
	return {
		type: ColumnWidthTypes.CUSTOM,
		custom: {
			value: percentage,
			unit: '%',
		},
	};
};

const useLayoutSelect = (
	sectionName = __( 'Section', 'kubio' ),
	replaceBlockInsteadInsert = false
) => {
	const { insertBlock, replaceInnerBlocks } =
		useDispatch( 'core/block-editor' );

	const { getBlockOrder, getClientIdsWithDescendants, getBlock } = useSelect(
		( select ) => ( {
			getBlockOrder: select( 'core/block-editor' ).getBlockOrder,
			getClientIdsWithDescendants:
				select( 'core/block-editor' ).getClientIdsWithDescendants,
			getBlock: select( 'core/block-editor' ).getBlock,
		} )
	);

	const getNextSectionNameAndId = ( nameRoot ) => {
		const currentIds = getClientIdsWithDescendants()
			.map( ( id ) => getBlock( id )?.attributes?.anchor )
			.filter( Boolean );

		const currentIdRoot = slugify( nameRoot );
		let currentSuffixIndex = 0;
		let currentSuffix = '';

		while (
			currentIds.indexOf( `${ currentIdRoot }${ currentSuffix }` ) !== -1
		) {
			currentSuffixIndex++;
			currentSuffix = `-${ currentSuffixIndex }`;
		}

		return {
			name: currentSuffixIndex
				? `${ nameRoot } ${ currentSuffixIndex }`
				: nameRoot,
			anchor: `${ currentIdRoot }${ currentSuffix }`,
		};
	};

	return ( clientId, columns, columnsContents = [] ) => {
		const { anchor, name } = getNextSectionNameAndId( sectionName );

		const row = createBlockWithDataHelper(
			'kubio/row',
			( blockDataHelper ) => {
				blockDataHelper.setProp( 'layout', {
					itemsPerRow: columns.length,
					custom: columns,
					equalHeight: true,
					equalWidth: false,
				} );
			}
		);

		row.innerBlocks = [];
		for ( const colObj of columns ) {
			const column = createBlockWithDataHelper(
				'kubio/column',
				( blockDataHelper ) => {
					blockDataHelper.setLocalStyle( 'columnWidth', colObj, {
						styledComponent: 'container',
					} );
				}
			);
			column.innerBlocks =
				columnsContents[ columns.indexOf( colObj ) ] || [];
			row.innerBlocks.push( column );
		}

		const newBlock = createBlock( 'kubio/section', {
			anchor,
			attrs: {
				name,
			},
		} );

		newBlock.innerBlocks = [ row ];

		if ( ! replaceBlockInsteadInsert ) {
			insertBlock(
				newBlock,
				getBlockOrder( clientId ).length,
				clientId,
				true
			);
		} else {
			replaceInnerBlocks( clientId, [ row ], true );
		}
	};
};

const hiddenHeroesClientIds = {};
const LayoutStructuresContainer = ( props ) => {
	const {
		clientId,
		insertLayout,
		replaceBlockInsteadInsert,
		defaultDisplayStructure = false,
	} = props;

	const [ isSummaryModalVisible, setShowSummaryModal ] = useState( false );
	const sectionRef = useRef();
	const [ , setDummyState ] = useState();
	const { getBlockName } = useSelect( blockEditorStore );
	const [ displayStructures, setDisplayStructures ] = useState(
		defaultDisplayStructure
	);
	const isHero = getBlockName( clientId ) === 'kubio/hero';
	const isSection = getBlockName( clientId ) === 'kubio/section';

	const { setOpenInserter: postSetOpenInserter } =
		useDispatch( 'core/edit-post' ) || {};

	const title = isHero
		? __( 'Select Hero layout', 'kubio' )
		: __( 'Select section layout', 'kubio' );
	const addBlankLabel =
		isHero || isSection
			? __( 'Select section layout', 'kubio' )
			: __( 'Add blank section', 'kubio' );
	const addSectionLabel =
		isHero || isSection
			? __( 'Change with a predesigned section', 'kubio' )
			: __( 'Add predesigned section', 'kubio' );
	let { setOpenInserter } = useDispatch( STORE_KEY ) || {
		setOpenInserter: postSetOpenInserter,
	};

	if ( ! setOpenInserter ) {
		setOpenInserter = postSetOpenInserter;
	}

	const onLayoutSelect = ( columns ) => {
		setDisplayStructures( false );
		insertLayout( clientId, columns );
	};

	const rowClassName = isHero
		? 'structures-list is-hero'
		: 'structures-list h-row';

	const isAIEnabled = useSelect( ( select ) => {
		return select( STORE_KEY )?.isAICapabilityEnabled?.();
	}, [] );
	const {
		useHandleInsert = _.noop,
		useIsAISetupComplete = _.noop,
		GenerateSectionModal = Fragment,
	} = applyFilters( 'kubio.ai-filters', {} );

	const aiIntermediateCallback = useCallback( ( pattern, insert ) => {
		sectionRef.current = {
			type: 'hand-pick',
			pattern,
			insert,
		};

		setShowSummaryModal( true );
	}, [] );

	const { onGenerateAiSection = _.noop } =
		useHandleInsert( {
			sectionClientId: clientId,
			insertBefore: false,
			shouldUseSectionClientId: true,
			aiIntermediateCallback,
		} ) || {};
	const [ aiSetupModal, aiCheckSetup ] = useIsAISetupComplete() || [];

	const handleGenerateAISection = useCallback(
		( ...args ) => {
			aiCheckSetup( () => onGenerateAiSection( ...args ) );
		},
		[ aiCheckSetup, onGenerateAiSection ]
	);

	const onChangeSection = useCallback( () => {
		setShowSummaryModal( false );
		handleGenerateAISection();
	}, [ handleGenerateAISection ] );

	const openTemplateGallery = useOpenSectionTemplateGallery();
	const onHideHeroLayoutPicker = () => {
		hiddenHeroesClientIds[ clientId ] = true;
		// eslint-disable-next-line no-restricted-syntax -- not an id, a new value that forces a re-render
		setDummyState( Math.random() );
	};

	if ( ! isKubioEditor() || displayStructures ) {
		const hideHeroLayoutStructure =
			isHero && hiddenHeroesClientIds[ clientId ];

		const hideCloseClass = ! isKubioEditor()
			? ' layout-structures--hide-close'
			: '';

		return (
			<div
				className={ classNames(
					'layout-structures d-flex flex-column',
					hideCloseClass,
					{
						'layout-structures--hidden': hideHeroLayoutStructure,
					}
				) }
			>
				<span className="layout-structures-title">{ title }</span>
				<span className={ rowClassName }>
					{ isHero ? (
						<HeroTemplatesList
							clientId={ clientId }
							onLayoutSelect={ onLayoutSelect }
						/>
					) : (
						<TemplatesList onLayoutSelect={ onLayoutSelect } />
					) }
				</span>
				{ isHero && (
					// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
					<Icon
						icon={ close }
						className="hero-layout-structures-close-button"
						onClick={ onHideHeroLayoutPicker }
					></Icon>
				) }
				{ ! isHero && (
					// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
					<span
						className="layout-structures-close-button"
						onClick={ () => setDisplayStructures( false ) }
					>
						<Icon icon={ close } size={ 20 } />
					</span>
				) }
			</div>
		);
	}

	const onAddPredesignedSection = () => {
		openTemplateGallery( {
			area: isHero ? 'header' : 'content',
			category: null,
			action: {
				type: replaceBlockInsteadInsert ? 'replace' : 'insert',
				areaClientId: replaceBlockInsteadInsert ? null : clientId,
				replaceClientId: replaceBlockInsteadInsert ? clientId : null,
			},
		} );
	};

	return (
		<>
			{ isSummaryModalVisible && (
				<GenerateSectionModal
					setVisible={ setShowSummaryModal }
					sectionRef={ sectionRef }
					onChangeSection={ onChangeSection }
					skipPreviousSummary={ true }
				/>
			) }
			<div className={ 'insert-options d-flex' }>
				<Button
					isPrimary
					onClick={ () => setDisplayStructures( true ) }
				>
					{ addBlankLabel }
				</Button>
				<Button isPrimary onClick={ onAddPredesignedSection }>
					{ addSectionLabel }
				</Button>
				{ isAIEnabled && ! ( isHero || isSection ) && (
					<>
						{ aiSetupModal }
						<Button
							className={ 'kubio-ai-button' }
							icon={ KubioAI }
							onClick={ handleGenerateAISection }
						>
							{ __( 'Generate with AI', 'kubio' ) }
						</Button>
					</>
				) }
			</div>
		</>
	);
};

function useDirectInsert() {
	const { insertBlock } = useDispatch( 'core/block-editor' );
	const { getBlockOrder } = useSelect( 'core/block-editor' );

	const onDirectInsert = ( block, parentClientId ) => {
		insertBlock(
			block,
			getBlockOrder( parentClientId ).length,
			parentClientId,
			true
		);
	};

	return onDirectInsert;
}

let cachedContent = null;

const contentRetrieval = async ( {
	kubioThemeAssetsUrlBase,
	stylesheet: themeStylesheet,
	template: themeTemplate,
	abortSignal,
} ) => {
	if ( cachedContent ) {
		return cachedContent.map( ( block ) => refreshBlockStyleRefs( block ) );
	}

	const url = addQueryArgs(
		`https://themes.kubiobuilder.com/${ themeStylesheet }__${ themeTemplate }__only-front.data`,
		{
			json: 'true',
		}
	);
	try {
		const response = await fetch( url, {
			signal: abortSignal,
		} );

		if ( ! response.ok ) {
			return null;
		}

		const json = await response.json();
		const frontPage = _.get( json, [ 'pages', 'front-page' ] );

		if ( frontPage ) {
			const newTemplate = frontPage.replaceAll(
				'{{{kubio_asset_base_url}}}',
				kubioThemeAssetsUrlBase
			);
			const newBlocks = parse( newTemplate );
			if ( ! newBlocks && ! newBlocks.length ) {
				return null;
			}
			cachedContent = newBlocks.map( ( block ) =>
				refreshBlockStyleRefs( block )
			);
			return cachedContent;
		}
	} catch ( e ) {
		return null;
	}
	return null;
};

const LayoutPicker_ = ( props ) => {
	const { clientId, frontPageSuggestions, replaceBlockInsteadInsert } = props;
	const insertLayout = useLayoutSelect(
		__( 'Section', 'kubio' ),
		replaceBlockInsteadInsert
	);
	const onDirectInsert = useDirectInsert();

	const onDrop = useCallback(
		( event ) => {
			event.preventDefault();
			const blocks = window?.kubioDraggingData?.blocks;
			const isDraggedFromInserter =
				window.kubioDraggingData?.type === 'inserter';

			let columns = [ getPercentageColumn( 100 ) ];
			if ( blocks && isDraggedFromInserter ) {
				if ( blocks[ 0 ].name === 'kubio/query-layout' ) {
					onDirectInsert( blocks[ 0 ], clientId );

					window.kubioDraggingData = null;
					return;
				}
				// if dropped a row or a section just a an empty one
				if (
					( blocks.length === 1 &&
						blocks[ 0 ].name === 'kubio/row' ) ||
					blocks[ 0 ].name === 'kubio/section'
				) {
					columns = [
						getPercentageColumn( 50 ),
						getPercentageColumn( 50 ),
					];

					insertLayout( clientId, columns );

					return;
				}

				insertLayout( clientId, columns, [ blocks ] );

				window.kubioDraggingData = null;
			}
		},
		[ clientId, insertLayout, onDirectInsert ]
	);

	const dropRef = useDropZone( {
		onDrop,
	} );

	return (
		<div id={ 'section-insert' } ref={ dropRef }>
			{ frontPageSuggestions }
			<div className={ 'insert-options-container' }>
				<LayoutStructuresContainer
					{ ...props }
					insertLayout={ insertLayout }
				/>
			</div>
		</div>
	);
};

const LayoutPicker = compose(
	createHigherOrderComponent( ( WrappedComponent ) => ( ownProps ) => {
		const { postType, postId, clientId, disableFPS = false } = ownProps;
		const [ frontPageBlocks, setFrontPageBlocks ] = useState( null );
		const [ hideFPS, setHideFPS ] = useState( disableFPS );
		const [ isInserting, setIsInserting ] = useState( false );
		const [ blocks ] = useEntityBlockEditor( 'postType', postType, {
			id: postId,
		} );
		const { replaceInnerBlocks } = useDispatch( 'core/block-editor' );
		const { getBlockHierarchyRootClientId } =
			useSelect( 'core/block-editor' );
		const contentClientId = getBlockHierarchyRootClientId( clientId );
		const {
			stylesheet,
			template,
			themeName,
			isKubioTheme,
			themeUri,
			kubioThemeAssetsUrlBase,
			kubioHasFpsScrollPreview,
			isFrontPage,
		} = useSelect( ( select ) => {
			const currentTheme = select( 'core' )?.getCurrentTheme();
			const settings = select( blockEditorStore )?.getSettings();

			return {
				stylesheet: currentTheme?.stylesheet,
				template: currentTheme?.template,
				themeName: currentTheme?.name,
				themeUri: settings?.themeUri,
				kubioThemeAssetsUrlBase: settings?.kubioThemeAssetsUrlBase,
				kubioHasFpsScrollPreview: settings?.kubioHasFpsScrollPreview,
				isKubioTheme: settings?.isKubioTheme,
				isFrontPage: select( STORE_KEY )?.getIsFrontPage?.() || false,
			};
		} );

		// the theme front page is offered only on an empty front page, so it is fetched only then ( not on every
		// editor load )
		const hasBlocks = blocks?.length > 0;
		useEffect( () => {
			if ( ! isFrontPage || ! stylesheet || ! template || hasBlocks ) {
				return;
			}

			const abortController = new AbortController();
			const { signal } = abortController;

			contentRetrieval( {
				kubioThemeAssetsUrlBase,
				stylesheet,
				template,
				abortSignal: signal,
			} ).then( ( newBlocks ) => {
				if ( newBlocks ) {
					setFrontPageBlocks( newBlocks );
				}
			} );

			return () => {
				abortController.abort();
			};
		}, [
			isFrontPage,
			kubioThemeAssetsUrlBase,
			stylesheet,
			template,
			hasBlocks,
		] );

		useEffect( () => {
			if ( isInserting === true ) {
				replaceInnerBlocks( contentClientId, frontPageBlocks );
			}
		}, [
			contentClientId,
			frontPageBlocks,
			isInserting,
			replaceInnerBlocks,
		] );

		// reset isInserting after added the blocks
		useEffect( () => {
			if ( blocks?.length === 0 && isInserting ) {
				setIsInserting( false );
			}
		}, [ blocks?.length, isInserting ] );

		if (
			hideFPS ||
			! isKubioTheme ||
			! isFrontPage ||
			blocks?.length > 0 ||
			frontPageBlocks === null
		) {
			return <WrappedComponent { ...ownProps } />;
		}

		const hideFPSPanel = () => {
			setHideFPS( true );
		};

		const previewImage = kubioHasFpsScrollPreview
			? `${ themeUri }/resources/images/front-page-preview.jpg`
			: `${ themeUri }/screenshot.jpg`;

		const previewImageClass = classNames(
			'kubio-front-page-preview-image-scroller',
			{
				'is-animated': kubioHasFpsScrollPreview,
			}
		);

		const importButtonClasses = classNames(
			'components-button btn-primary is-primary',
			{
				'is-busy': isInserting,
			}
		);

		const frontPageSuggestions = (
			<div className={ 'kubio-front-page-suggestions' }>
				<div className="content-holder">
					<div className="front-page-preview">
						<div className="kubio-front-page-preview-browser-bar">
							<div className="kubio-front-page-preview-browser-dot"></div>
							<div className="kubio-front-page-preview-browser-dot"></div>
							<div className="kubio-front-page-preview-browser-dot"></div>
						</div>
						<div className={ previewImageClass }>
							<img
								src={ previewImage }
								alt={ __( 'Theme preview.', 'kubio' ) }
							/>
						</div>
					</div>
					<div className="messages-area">
						<h3 className={ 'title' }>
							{ __(
								'Hey, it seems that you lack some content on this page.',
								'kubio'
							) }
						</h3>
						<p className={ 'content' }>
							{ sprintf(
								// translators: %s is for the Theme's name.
								__(
									'Would you like some help with that? The %s homepage has beautiful ready-made content sections that you can start customizing right away.',
									'kubio'
								),
								themeName?.raw
							) }
						</p>
						<div className={ 'action-buttons' }>
							<Button
								onClick={ () => setIsInserting( true ) }
								disabled={ isInserting }
								className={ importButtonClasses }
							>
								{ sprintf(
									// translators: %1$s is for the Theme's name.
									__( 'Yes, import %1$s homepage', 'kubio' ),
									themeName?.raw
								) }
							</Button>
							<Button
								isLink
								variant="link"
								onClick={ hideFPSPanel }
								className="button-link"
							>
								{ __( 'No, thanks', 'kubio' ) }
							</Button>
						</div>
					</div>
				</div>

				<span
					className="kubio-front-page-suggestions-close-button"
					onClick={ hideFPSPanel }
					onKeyDown={ ( event ) => {
						if ( event.key === 'Enter' || event.key === ' ' ) {
							event.preventDefault();
							hideFPSPanel();
						}
					} }
					role="button"
					tabIndex={ 0 }
				>
					×
				</span>
			</div>
		);

		return (
			<WrappedComponent
				{ ...ownProps }
				frontPageSuggestions={ frontPageSuggestions }
			/>
		);
	} ),
	memo
)( LayoutPicker_ );

export { LayoutPicker };
