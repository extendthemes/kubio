import {
	closestCenter,
	DndContext,
	PointerSensor,
	useSensor,
	useSensors,
} from '@dnd-kit/core';
import {
	SortableContext,
	useSortable,
	verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { DeleteItemIcon, DuplicateItemIcon } from '@kubio/icons';
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';
import { dragHandle, Icon } from '@wordpress/icons';
import {
	Accordion,
	AccordionItem,
	AccordionItemHeading,
	AccordionItemButton,
	AccordionItemPanel,
} from 'react-accessible-accordion';
import classnames from 'classnames';
import { difference, noop } from 'lodash';
import {
	BaseControl,
	Button,
	ToggleControl,
	Tooltip,
} from '@wordpress/components';
import { CanvasIcon } from '../canvas-icon';
import { stripTags } from '@kubio/utils';

// the drag listeners of an item, for its handle
const SortableHandleContext = createContext( {} );

const DragHandle = () => {
	const { attributes, listeners } = useContext( SortableHandleContext );
	return (
		<Icon
			icon={ dragHandle }
			className={ 'draggable-item' }
			{ ...attributes }
			{ ...listeners }
		/>
	);
};

// the items move on the y axis only
const lockToYAxis = ( { transform } ) => ( { ...transform, x: 0 } );

const SortableItem = ( {
	item,
	itemIndex,
	nrItems,
	headingRenderer,
	contentRendered,
	accordionItemProps,
	accordionHeadinProps,
	accordionButtonProps,
	accordionContentProp = {},
	onDelete,
	onDuplicate,
	onSelect,
	onToggleTarget,
	toggleTarget,
	allowDuplicate,
	allowDelete,
	allowDeleteLast,
	activeItems,
	setActiveItems,
	allowMultipleExpanded,
	isSimpleAccordion,
	sortDisable,
	tooltip = true,
} ) => {
	const {
		attributes,
		listeners,
		setNodeRef,
		transform,
		transition,
		isDragging,
	} = useSortable( { id: item.id, disabled: sortDisable } );

	// AccordionItem takes no ref: the sortable node is the item element around the title
	const setItemNodeRef = useCallback(
		( element ) =>
			setNodeRef(
				element?.closest(
					'[data-accordion-component="AccordionItem"]'
				) || null
			),
		[ setNodeRef ]
	);
	const handleContext = useMemo(
		() => ( { attributes, listeners } ),
		[ attributes, listeners ]
	);

	const onStopPropagation = ( event ) => {
		event.preventDefault();
		event.stopPropagation();
		event.nativeEvent.stopImmediatePropagation();
	};
	const isActive = useMemo(
		() => activeItems.includes( item.id ),
		[ activeItems, item ]
	);

	const getAccordionItemClasses = () => {
		const classes = [ 'accordion__item' ];
		if ( isActive && ! isSimpleAccordion ) {
			classes.push( 'accordion__item__is_opened' );
		}
		if ( item.isSelected ) {
			classes.push( 'is-selected' );
		}
		if ( item.forcehide ) {
			classes.push( 'h-force-hide' );
		}
		// the class react-sortable-hoc gave its drag helper: the styles of the dragged item use it
		if ( isDragging ) {
			classes.push( 'kubio-sortable-accordion-list' );
		}
		return classes.join( ' ' );
	};

	const toggleItem = useCallback( () => {
		if ( activeItems.includes( item.id ) ) {
			setActiveItems( difference( activeItems, [ item.id ] ) );
		} else if ( allowMultipleExpanded ) {
			setActiveItems( [ ...activeItems, item.id ] );
		} else {
			setActiveItems( [ item.id ] );
		}

		onSelect( item );
	}, [ setActiveItems, item, onSelect, activeItems ] );
	return (
		<AccordionItem
			uuid={ item.id }
			className={ getAccordionItemClasses() }
			{ ...accordionItemProps }
			style={ {
				transform: CSS.Translate.toString( transform ),
				transition,
				position: isDragging ? 'relative' : undefined,
				zIndex: isDragging ? 1 : undefined,
			} }
			dangerouslySetExpanded={ isActive }
		>
			<AccordionItemHeading { ...accordionHeadinProps }>
				<AccordionItemButton { ...accordionButtonProps }>
					{ /* eslint-disable-next-line jsx-a11y/click-events-have-key-events */ }
					<div
						ref={ setItemNodeRef }
						role={ 'button' }
						tabIndex={ -1 }
						onClick={ toggleItem }
					>
						<div className={ 'kubio-sortable-accordion-title' }>
							<div className="kubio-sortable-accordion-info">
								{ ! sortDisable && (
									<SortableHandleContext.Provider
										value={ handleContext }
									>
										<DragHandle />
									</SortableHandleContext.Provider>
								) }

								{ item.icon !== false && (
									<CanvasIcon
										className="kubio-sortable-accordion-title__icon"
										name={ item.icon }
									/>
								) }

								{ tooltip ? (
									<Tooltip text={ headingRenderer( item ) }>
										<div
											className={
												'kubio-sortable-accordion-title__text'
											}
										>
											{ headingRenderer(
												item,
												itemIndex
											) }
										</div>
									</Tooltip>
								) : (
									<div
										className={
											'kubio-sortable-accordion-title__text'
										}
									>
										{ headingRenderer( item, itemIndex ) }
									</div>
								) }
							</div>
							<div className="kubio-sortable-acordion-icon-container">
								{ allowDelete &&
									( nrItems > 1 || allowDeleteLast ) && (
										<Button
											isSmall
											icon={ DeleteItemIcon }
											iconSize={ 20 }
											className={
												'kubio-sortable-acordion-icon'
											}
											onClick={ ( event ) => {
												onStopPropagation( event );
												onDelete( item, itemIndex );
											} }
										/>
									) }
								{ allowDuplicate && (
									<Button
										isSmall
										icon={ DuplicateItemIcon }
										iconSize={ 20 }
										className={
											'kubio-sortable-acordion-icon'
										}
										onClick={ ( event ) => {
											onStopPropagation( event );
											onDuplicate( item.id, false, {
												...item,
											} );
										} }
									/>
								) }
								{ toggleTarget && (
									// eslint-disable-next-line jsx-a11y/click-events-have-key-events
									<div
										role={ 'button' }
										tabIndex={ -1 }
										className="toggle-control-wrapper"
										onClick={ ( event ) => {
											event.stopPropagation();
										} }
									>
										<ToggleControl
											onChange={ ( event ) => {
												onToggleTarget(
													item,
													event,
													itemIndex
												);
											} }
											checked={ item[ toggleTarget ] }
										/>
									</div>
								) }
							</div>
						</div>
					</div>
				</AccordionItemButton>
			</AccordionItemHeading>
			{ contentRendered && typeof contentRendered === 'function' && (
				<AccordionItemPanel { ...accordionContentProp }>
					{ contentRendered( item, itemIndex, isActive ) }
				</AccordionItemPanel>
			) }
		</AccordionItem>
	);
};

const SortableList = ( props ) => {
	const {
		items = [],
		onSortEnd = noop,
		lockAxis = 'y',
		headingRenderer = noop,
		contentRendered = null,
		accordionProps = {},
		accordionItemProps = {},
		accordionHeadinProps = {},
		accordionButtonProps = {},
		accordionContentProps = {},
		onDelete = noop,
		onDuplicate = noop,
		onSelect = noop,
		onToggleTarget,
		toggleTarget = false,
		allowDuplicate,
		allowDelete,
		allowDeleteLast,
		isSimpleAccordion,
		activeItems: initialActiveItems = null,
		allowMultipleExpanded = false,
		sortDisable = false,
		tooltip = true,
	} = props;
	const initialState = initialActiveItems !== null ? initialActiveItems : [];
	const [ activeItems, setActiveItems ] = useState( initialState );

	useEffect( () => {
		//we check if the initialActiveItems is null to know if the activeItems are managed by the block or are only
		//internally managed. If the items are managed by the block the initialValue will be an array if not the default value
		//of null will be present
		if (
			initialActiveItems?.length &&
			difference( initialActiveItems, activeItems )
		) {
			setActiveItems( initialActiveItems );
		}
	}, [ initialActiveItems ] );

	// a few pixels before a drag starts, so a click on the handle stays a click
	const sensors = useSensors(
		useSensor( PointerSensor, { activationConstraint: { distance: 4 } } )
	);
	// the order shown right after a drop, until the new items come back ( the block's value is written a moment later ):
	// without it the rows went back to their old places for an instant, then swapped
	const [ droppedOrder, setDroppedOrder ] = useState( null );
	useEffect( () => {
		setDroppedOrder( null );
	}, [ items ] );
	const shownItems = useMemo( () => {
		if ( ! droppedOrder ) {
			return items;
		}
		return droppedOrder
			.map( ( index ) => items[ index ] )
			.filter( Boolean );
	}, [ items, droppedOrder ] );

	const ids = useMemo( () => items.map( ( { id } ) => id ), [ items ] );
	const onDragEnd = useCallback(
		( { active, over } ) => {
			if ( ! over || active.id === over.id ) {
				return;
			}
			const oldIndex = ids.indexOf( active.id );
			const newIndex = ids.indexOf( over.id );
			const order = items.map( ( item, index ) => index );
			order.splice( newIndex, 0, order.splice( oldIndex, 1 )[ 0 ] );
			setDroppedOrder( order );
			onSortEnd( { oldIndex, newIndex } );
		},
		[ ids, items, onSortEnd ]
	);
	const shownIds = useMemo(
		() => shownItems.map( ( { id } ) => id ),
		[ shownItems ]
	);

	const nrItems = items.length;

	return (
		<DndContext
			sensors={ sensors }
			collisionDetection={ closestCenter }
			modifiers={ lockAxis === 'y' ? [ lockToYAxis ] : [] }
			onDragEnd={ onDragEnd }
		>
			<SortableContext
				items={ shownIds }
				strategy={ verticalListSortingStrategy }
				disabled={ sortDisable }
			>
				<Accordion allowZeroExpanded={ true } { ...accordionProps }>
					{ shownItems.map( ( item, index ) => (
						<SortableItem
							key={ item.id }
							item={ item }
							nrItems={ nrItems }
							itemIndex={ index }
							activeItems={ activeItems }
							setActiveItems={ setActiveItems }
							allowMultipleExpanded={ allowMultipleExpanded }
							contentRendered={ contentRendered }
							headingRenderer={ headingRenderer }
							accordionItemProps={ accordionItemProps }
							accordionHeadinProps={ accordionHeadinProps }
							accordionButtonProps={ accordionButtonProps }
							accordionContentProps={ accordionContentProps }
							onDelete={ onDelete }
							onToggleTarget={ onToggleTarget }
							toggleTarget={ toggleTarget }
							onDuplicate={ onDuplicate }
							onSelect={ onSelect }
							allowDuplicate={ allowDuplicate }
							allowDelete={ allowDelete }
							allowDeleteLast={ allowDeleteLast }
							isSimpleAccordion={ isSimpleAccordion }
							sortDisable={ sortDisable }
							tooltip={ tooltip }
						/>
					) ) }
				</Accordion>
			</SortableContext>
		</DndContext>
	);
};
const headingRendererFallback = ( item ) => {
	return stripTags( item?.title );
};

const defaultProps = {
	items: [],
	headingRenderer: headingRendererFallback,
	contentRendered: null,
	accordionProps: {},
	accordionItemProps: {},
	accordionHeadinProps: {},
	accordionButtonProps: {},
	accordionContentProps: {},
	onDelete: noop,
	onDuplicate: noop,
	onSortEnd: noop,
	onToggleTarget: null,
	toggleTarget: false,
	allowDuplicate: true,
	allowDelete: true,
	lockAxis: 'y',
	sortDisable: false,
	tooltip: true,
};

const SortableAccordion = ( props = {} ) => {
	const listProps = {
		...defaultProps,
		...props,
	};

	const isSimpleAccordion = ! listProps.contentRendered;

	return (
		<BaseControl className="kubio-control">
			<div
				className={ classnames( [ 'kubio-sortable-accordion' ], {
					'kubio-sortable-accordion--simple': isSimpleAccordion,
				} ) }
			>
				<SortableList
					{ ...listProps }
					isSimpleAccordion={ isSimpleAccordion }
					tooltip={ listProps.tooltip }
				/>
			</div>
		</BaseControl>
	);
};

export { SortableAccordion };
export default SortableAccordion;
