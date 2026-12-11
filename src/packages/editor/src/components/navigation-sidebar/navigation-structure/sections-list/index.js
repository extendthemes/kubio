import {
	KubioPopup,
	TemplateLockControls,
	TemplateLockModal,
	useTemplatePartLock,
} from '@kubio/controls';
import { createBlock, serialize } from '@wordpress/blocks';
import { Button } from '@wordpress/components';
import { compose, useIsomorphicLayoutEffect } from '@wordpress/compose';
import {
	useDispatch,
	useRegistry,
	useSelect,
	withDispatch,
	withSelect,
} from '@wordpress/data';
import {
	memo,
	useCallback,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { cog, plus } from '@wordpress/icons';
import classnames from 'classnames';
import _, { find, first, last, noop, set } from 'lodash';
import { ListItem } from './list-item';
import { SectionListManager } from './manager';
import { SectionListMenuContextProvider } from './menu-context';

import {
	closestCenter,
	DndContext,
	PointerSensor,
	useSensor,
	useSensors,
} from '@dnd-kit/core';
import {
	rectSortingStrategy,
	SortableContext,
	useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { getNamesOfBlocks } from '@kubio/block-library';
import isEqual from 'react-fast-compare';
import {
	INSERTER_TYPES_BY_AREA,
	LABEL_BY_TEMPLATE_PART_AREA,
	SUPPORTED_TEMPLATE_PARTS,
	TEMPLATE_PARTS_AREAS,
} from './constants';
import { STORE_KEY } from '@kubio/constants';
import { useOpenSectionTemplateGallery } from '@kubio/utils';
import { useShowRenderedPostContent } from '@kubio/core-hooks';

const blockNames = getNamesOfBlocks();

const SortableItem = memo(
	( {
		id,
		area,
		isPrev = false,
		isNext = false,
		dimensions,
		clientIds,
		showHandle,
		selectableClientId,
		hideControls,
	} ) => {
		const { setNodeRef, transform, transition, isDragging } = useSortable( {
			id,
		} );

		const style = {
			transform: CSS.Translate.toString( transform ),
			transition,
			// opacity: isDragging ? 0.5 : undefined,
			zIndex: isDragging ? 1000 : undefined,
			with: dimensions?.width,
			height: dimensions?.height,
		};

		return (
			<ListItem
				area={ area }
				ref={ setNodeRef }
				style={ style }
				clientIds={ clientIds }
				id={ id }
				isNext={ isNext }
				isPrev={ isPrev }
				showHandle={ showHandle }
				selectableClientId={ selectableClientId }
				hideControls={ hideControls }
			/>
		);
	}
);

const SortableSectionsList = ( {
	sortableItems: outsideSortableItems,
	area,
	onSortEnd,
} ) => {
	const sensors = useSensors( useSensor( PointerSensor ) );

	// Here is a tricky scheme with dummy-<id>
	// After sorting, a clone of the initial section is added to localItems with id dummy-<id>
	// The clone is then removed in two steps - first the initial section is removed, then in the next render the dummy-<id> clone is removed
	// This seems to prevent React from re-rendering all nodes between the old and new positions
	const [ localItems, setLocalItems ] = useState( outsideSortableItems );

	const ref = useRef();

	useLayoutEffect( () => {
		// here is the part where we check if we have the dummy item and if the old item is still present
		// if the old item is still present we remove it
		if ( ! isEqual( outsideSortableItems, localItems ) ) {
			const dummyItem = localItems.find( ( { id } ) =>
				id.startsWith( 'dummy-' )
			);

			if ( dummyItem ) {
				const oldItemId = dummyItem.id.replace( 'dummy-', '' );
				const hasOldItemId = localItems.some(
					( { id } ) => id === oldItemId
				);

				if ( hasOldItemId ) {
					const newLocalItems = localItems.filter(
						( { id } ) => id !== oldItemId
					);
					setLocalItems( newLocalItems );
					return;
				}
			}

			setLocalItems( outsideSortableItems );
		}
	}, [ outsideSortableItems, localItems ] );

	const [ draggedItemDimensions, setDraggedItemDimensions ] =
		useState( null );

	const onSortEndRef = useRef( onSortEnd );

	useIsomorphicLayoutEffect( () => {
		onSortEndRef.current = onSortEnd;
	}, [ onSortEnd ] );

	const handleDragEnd = useCallback(
		( event ) => {
			const { active, over } = event;

			if ( active.id !== over.id ) {
				const activeId = localItems.findIndex(
					( item ) => item.id === active.id
				);
				const activeItem = localItems[ activeId ];

				const overId = localItems.findIndex(
					( item ) => item.id === over.id
				);

				const overItem = localItems[ overId ];

				const newLocalItems = Array.from( localItems );

				newLocalItems.splice( overId, 0, {
					...activeItem,
					id: `dummy-${ activeItem.id }`,
				} );

				setLocalItems( newLocalItems );

				let startingIndex = overItem.startIndex;
				if ( overId > activeId ) {
					startingIndex = overItem.endIndex;
				}

				onSortEndRef.current( {
					startingIndex,
					clientIds: activeItem.clientIds,
				} );

				setDraggedItemDimensions( null );
			}
		},
		[ localItems ]
	);

	const onDragStart = useCallback( ( event ) => {
		const { active } = event;

		const rect = event.activatorEvent.target
			?.closest( '.kubio-page-section-item' )
			?.getBoundingClientRect();

		setDraggedItemDimensions( {
			id: active.id,
			width: rect?.width,
			height: rect?.height,
		} );
	}, [] );

	return (
		<div className="kubio-sections-list" ref={ ref }>
			{ /* always the same sensors ( dnd kit keeps them in a hook's dependencies: a list changing size warned );
			one item is not draggable through the SortableContext's disabled */ }
			<DndContext
				sensors={ sensors }
				collisionDetection={ closestCenter }
				onDragEnd={ handleDragEnd }
				onDragStart={ onDragStart }
			>
				<SortableContext
					items={ localItems }
					strategy={ rectSortingStrategy }
					disabled={ localItems.length < 2 }
				>
					{ localItems.map(
						( {
							id: localId,
							clientIds,
							selectableClientId,
							hideControls,
						} ) => (
							<SortableItem
								key={ localId }
								area={ area }
								id={ localId }
								clientIds={ clientIds }
								hideControls={ hideControls }
								isDummy={ localId.startsWith( 'dummy-' ) }
								selectableClientId={ selectableClientId }
								isPrev={ localItems.some(
									( { id: i } ) => i === `dummy-${ localId }`
								) }
								dimensions={
									draggedItemDimensions?.id === localId
										? draggedItemDimensions
										: null
								}
								showHandle={ localItems.length > 1 }
							/>
						)
					) }
				</SortableContext>
			</DndContext>
		</div>
	);
};

const SectionsListArea = ( {
	name: templatePartName = '',
	reorderBlocks,
	templatePart = {},
	blockTypes,
	selectBlock,
	templatePartClientId,
	label,
} ) => {
	const area = templatePart?.area;
	const defaultPatternType =
		INSERTER_TYPES_BY_AREA[ TEMPLATE_PARTS_AREAS.CONTENT ];
	const inserterType = _.get(
		INSERTER_TYPES_BY_AREA,
		area,
		defaultPatternType
	);

	const ref = useRef();
	const lockButtonRef = useRef();
	const sectionsListRef = useRef();
	const [ popupIsOpened, setPopupIsOpened ] = useState( false );
	const { setOpenInserter } = useDispatch( STORE_KEY );
	const partialName = inserterType;
	const { isUnlocked } = useTemplatePartLock( partialName );
	const [ isWizardShown, setIsWizardShown ] = useState( false );
	const { postType, postId } = useSelect(
		( select ) => select( STORE_KEY )?.getPage()?.context || {},
		[]
	);

	// a template part edited on its own: its blocks are at the root of the editor, there is no wrapper block
	const isEditingTemplatePart = useSelect(
		( select ) =>
			select( STORE_KEY )?.getEditedPostType?.() === 'wp_template_part',
		[]
	);
	// the block that holds the area blocks: the wrapper block on pages, the editor root ( '' ) in a template part
	const areaClientId =
		isEditingTemplatePart && ! templatePart?.clientId
			? ''
			: templatePart?.clientId;

	const innerBlocks = useSelect(
		( select ) =>
			select( 'core/block-editor' ).getBlocks( templatePartClientId ),
		[ templatePartClientId ]
	);

	const registry = useRegistry();

	const sortableItems = useMemo( () => {
		return innerBlocks.map( ( block, index ) => {
			return {
				id: block.clientId,
				clientIds: [ block.clientId ],
				startIndex: index,
				endIndex: index,
				selectableClientId: block.clientId,
			};
		} );
	}, [ innerBlocks ] );

	const openTemplateGallery = useOpenSectionTemplateGallery();
	const showRenderedPostContent = useShowRenderedPostContent(
		postType,
		postId
	);

	// if the render content is displayed instead the post content do no show the content section
	if ( templatePartName === 'core/post-content' && showRenderedPostContent ) {
		return <></>;
	}

	const canBeLockedTemplateParts = [ 'header', 'footer', 'sidebar' ];

	//we support the template part block to be set as header/footer. But we won't have all the features enabled for
	//the template part block. For example the lock mechanic is disabled
	const isKubioBlock = templatePartName.includes( 'kubio' );

	const showLock =
		isKubioBlock && canBeLockedTemplateParts.includes( partialName );

	const onSortEnd = ( { startingIndex, clientIds } ) => {
		reorderBlocks( innerBlocks, startingIndex, clientIds );
	};

	const getBlockTitle = () => {
		const name = templatePartName;
		const found = find( blockTypes, { name } );
		return found?.title || name;
	};

	const getTemplatePartLabel = () => {
		let _label = LABEL_BY_TEMPLATE_PART_AREA[ area ];
		if ( ! _label ) {
			_label = getBlockTitle();
		}
		return _label;
	};

	const buttonStyling = ( name, extraClasses = [] ) => {
		if ( area === TEMPLATE_PARTS_AREAS.HEADER ) {
			return [ 'btn-primary', 'header-button' ]
				.concat( extraClasses )
				.join( ' ' );
		}

		return [ 'btn-primary' ].concat( extraClasses ).join( ' ' );
	};

	const buttonContent = () => {
		switch ( area ) {
			case TEMPLATE_PARTS_AREAS.HEADER:
				return __( 'Choose header design', 'kubio' );
			case TEMPLATE_PARTS_AREAS.FOOTER:
				return __( 'Choose footer design', 'kubio' );
			case TEMPLATE_PARTS_AREAS.SIDEBAR:
				return __( 'Add section', 'kubio' );
			default:
				return __( 'Add predesigned section', 'kubio' );
		}
	};

	const onSelectTemplatePart = async () => {
		registry.batch( () => {
			registry
				.dispatch( 'core/block-editor' )
				.selectBlock( templatePart.clientId );
			registry
				.dispatch( STORE_KEY )
				.setKubioNavigationActiveButton( 'block-settings', {
					keepOnBlockChange: true,
				} );
		} );
	};

	const canAddSection = () => {
		// a template part edited on its own: only a header / footer design replaces it ( no post content to add sections to )
		if ( isEditingTemplatePart ) {
			return [
				TEMPLATE_PARTS_AREAS.HEADER,
				TEMPLATE_PARTS_AREAS.FOOTER,
			].includes( area );
		}
		return inserterType;
	};

	// the theme's own header / footer ( a core/template-part of a block theme that isn't Kubio's, e.g. Ipsum ): its blocks
	// can't be edited on the page, so a design picked for it replaces it with a Kubio header / footer, a new template
	// part holding the design, in the current template
	const replacesThemeTemplatePart =
		! isKubioBlock &&
		! isEditingTemplatePart &&
		[ TEMPLATE_PARTS_AREAS.HEADER, TEMPLATE_PARTS_AREAS.FOOTER ].includes(
			area
		);

	const replaceWithKubioTemplatePart = async ( blocks ) => {
		const { saveEntityRecord } = registry.dispatch( 'core' );
		const theme = registry.select( 'core' ).getCurrentTheme()?.stylesheet;
		const parts =
			( await registry
				.resolveSelect( 'core' )
				.getEntityRecords( 'postType', 'wp_template_part', {
					per_page: -1,
				} ) ) || [];
		// the first free slug: the REST API saves a second part with a slug already taken ( kubio-header is often there,
		// imported for the theme )
		const baseSlug = `kubio-${ area }`;
		let slug = baseSlug;
		for ( let i = 2; parts.some( ( part ) => part.slug === slug ); i++ ) {
			slug = `${ baseSlug }-${ i }`;
		}
		try {
			const part = await saveEntityRecord(
				'postType',
				'wp_template_part',
				{
					slug,
					title:
						area === TEMPLATE_PARTS_AREAS.HEADER
							? // translators: the title of a template part Kubio creates: the site's header, the area at the top of every page
							  __( 'Kubio Header', 'kubio' )
							: // translators: the title of a template part Kubio creates: the site's footer, the area at the bottom of every page
							  __( 'Kubio Footer', 'kubio' ),
					area,
					content: serialize( blocks ),
				},
				{ throwOnError: true }
			);
			registry
				.dispatch( 'core/block-editor' )
				.replaceBlock(
					templatePart.clientId,
					createBlock(
						area === TEMPLATE_PARTS_AREAS.HEADER
							? blockNames.HEADER
							: blockNames.FOOTER,
						{ slug: part.slug, theme: part.theme || theme }
					)
				);
		} catch ( e ) {
			registry
				.dispatch( 'core/notices' )
				.createErrorNotice(
					e?.message ||
						__( 'The design could not be applied.', 'kubio' ),
					{ type: 'snackbar' }
				);
		}
	};

	const addSection = () => {
		if ( replacesThemeTemplatePart ) {
			openTemplateGallery( {
				area,
				action: { type: 'none' },
				after: replaceWithKubioTemplatePart,
			} );
			return;
		}

		let actionType = 'insert';
		let replaceClientId = null;
		switch ( area ) {
			case TEMPLATE_PARTS_AREAS.HEADER:
			case TEMPLATE_PARTS_AREAS.FOOTER:
			case TEMPLATE_PARTS_AREAS.SIDEBAR:
				actionType = 'replace';
				replaceClientId = areaClientId;
				break;
			default:
				actionType = 'insert';
		}

		openTemplateGallery( {
			// a theme's own template part areas ( uncategorized, Ipsum's search bar ) have no designs of their own: they
			// get the content sections, as their Add predesigned section button says
			area: Object.values( TEMPLATE_PARTS_AREAS ).includes( area )
				? area
				: TEMPLATE_PARTS_AREAS.CONTENT,
			category: null,
			action: {
				areaClientId,
				type: actionType,
				replaceClientId,
			},
			after: ( newBlocks ) => {
				let blockToSelect = null;
				switch ( area ) {
					case TEMPLATE_PARTS_AREAS.HEADER:
						blockToSelect = newBlocks.find(
							( block ) => block.name === blockNames.HERO
						)?.clientId;
						break;
					default:
						blockToSelect = first( newBlocks )?.clientId;
				}

				if ( blockToSelect ) {
					selectBlock( blockToSelect );
				}
			},
		} );
	};

	function addBlocks() {
		setOpenInserter(
			`pattern-inserter/${ inserterType }-blocks`,
			templatePart.clientId
		);
	}

	const containerClasses = [ 'kubio-full-section' ];
	if ( showLock ) {
		if ( isUnlocked ) {
			containerClasses.push( 'kubio-full-section--unlocked' );
		} else {
			containerClasses.push( 'kubio-full-section--locked' );
		}
	}

	return (
		<div ref={ ref } className={ containerClasses.join( ' ' ) }>
			{ showLock && (
				// eslint-disable-next-line jsx-a11y/click-events-have-key-events
				<div
					ref={ lockButtonRef }
					tabIndex={ -1 }
					role={ 'button' }
					className={ classnames( 'kubio-full-section-overlay', {
						'kubio-full-section-overlay--show-popup': popupIsOpened,
					} ) }
				/>
			) }
			<div className={ 'kubio-subsidebar-container' }>
				<div
					className={ classnames(
						'components-panel__header',
						'interface-complementary-area-header',
						'kubio-subsidebar-title',
						'kubio-subsidebar-title-header'
					) }
					tabIndex={ -1 }
				>
					<div className={ 'kubio-sidebar-title-text' }>
						{ label || getTemplatePartLabel() }
					</div>
					<div className="dummy-column" />

					<div
						ref={ sectionsListRef }
						className="section-list-header-buttons-holder"
					>
						{ showLock && ! isUnlocked && (
							<KubioPopup
								position={ 'middle right' }
								className={ `kubio-options-popover kubio-template-controls-popover` }
								buttonRef={ lockButtonRef }
								anchorRef={ sectionsListRef }
								selectorToIgnoreOnClickOutside={
									'.h-template-wizard__modal'
								}
								onOpen={ () => setPopupIsOpened( true ) }
								onClose={ () => setPopupIsOpened( false ) }
							>
								<TemplateLockModal
									title={ __(
										'Choose editing mode',
										'kubio'
									) }
								>
									<TemplateLockControls
										isWizardShown={ isWizardShown }
										setIsWizardShown={ setIsWizardShown }
										templatePart={ partialName }
									/>
								</TemplateLockModal>
							</KubioPopup>
						) }

						{
							<>
								{ /* no wrapper block to select ( template part edited on its own, classic theme content ) */ }
								{ templatePart?.clientId && (
									<Button
										isSmall
										icon={ cog }
										className={ 'section-icon-container' }
										onClick={ onSelectTemplatePart }
										showTooltip
										tooltipPosition={ 'top left' }
										label={ __( 'Settings', 'kubio' ) }
									/>
								) }

								<Button
									isSmall
									icon={ plus }
									className={ 'section-icon-container' }
									onClick={ addBlocks }
									showTooltip
									tooltipPosition={ 'top left' }
									label={ __( 'Add block/section', 'kubio' ) }
								/>
							</>
						}
					</div>
				</div>
			</div>

			<SortableSectionsList
				onSortEnd={ onSortEnd }
				sortableItems={ sortableItems }
				area={ area }
			/>

			{ ! sortableItems?.length && (
				<p className={ 'kubio-section-list-empty' }>
					{ area === TEMPLATE_PARTS_AREAS.HEADER ||
					area === TEMPLATE_PARTS_AREAS.FOOTER ||
					area === TEMPLATE_PARTS_AREAS.SIDEBAR
						? __( 'This area is empty.', 'kubio' )
						: __(
								'This page has no content yet. Start with a predesigned section.',
								'kubio'
						  ) }
				</p>
			) }

			{ canAddSection( templatePart ) && (
				<Button
					isPrimary
					onClick={ () => addSection() }
					className={ buttonStyling( templatePartName, [
						'kubio-button-add-blocks',
						'kubio-sidebar-add-section-button',
					] ) }
				>
					<span className={ 'kubio-header-section-main-button' }>
						{ buttonContent( templatePartName ) }
					</span>
				</Button>
			) }
		</div>
	);
};

const SectionsList = ( props ) => {
	return (
		<SectionListMenuContextProvider>
			<div className="block-editor-block-navigation__container kubio-interface kubio-section-list">
				<div className="block-editor-block-navigation__label">
					<SectionListManager { ...props } />
				</div>
			</div>
		</SectionListMenuContextProvider>
	);
};

export default compose(
	withSelect( ( select ) => {
		const {
			getSelectedBlockClientId,
			getBlock,
			getBlockParents,
			getClientIdsWithDescendants,
		} = select( 'core/block-editor' );

		const templateParts = getClientIdsWithDescendants()
			.map( getBlock )
			.filter( ( { name } ) =>
				SUPPORTED_TEMPLATE_PARTS.includes( name )
			);

		return {
			selectedBlockClientId: getSelectedBlockClientId(),
			templateParts,
			getBlockParents,
		};
	} ),
	withDispatch(
		(
			dispatch,
			{ onSelect = noop, getBlockParents, getBlockAttributes },
			registry
		) => {
			const { removeBlocks, moveBlockToPosition, updateBlockAttributes } =
				dispatch( 'core/block-editor' );

			const reorderBlocks = ( blocks, startingIndex, clientIds ) => {
				const parents = getBlockParents( first( clientIds ) );
				// blocks at the root ( a template part edited on its own, a classic theme page ): the root is '', null throws
				const parent = last( parents ) || '';
				registry.batch( () => {
					for ( let i = 0; i < clientIds.length; i++ ) {
						moveBlockToPosition(
							clientIds[ i ],
							parent,
							parent,
							startingIndex + i
						);
					}
				} );
			};

			const updateBlockAttribute = ( clientId, path, value ) => {
				let attributes = getBlockAttributes( clientId );
				attributes = set( attributes, path, value );
				updateBlockAttributes( clientId, { ...attributes } );
			};
			return {
				selectBlock( clientId ) {
					dispatch( 'core/block-editor' ).selectBlock( clientId );
					onSelect( clientId );
				},
				removeBlocks,
				reorderBlocks,
				updateBlockAttribute,
			};
		}
	)
)( SectionsList );

export { SectionsListArea };
