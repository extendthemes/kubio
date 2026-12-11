import { InputControl, KubioPopover } from '@kubio/controls';
import { useBlocksOwnerDocument } from '@kubio/editor-data';
import { DeleteItemIcon } from '@kubio/icons';
import { isGutentagPrefixed, scrollIntoView } from '@kubio/utils';
import {
	BaseControl,
	Button,
	Flex,
	FlexItem,
	Tooltip,
} from '@wordpress/components';
import { useMergeRefs } from '@wordpress/compose';
import { useDispatch, useSelect } from '@wordpress/data';
import {
	forwardRef,
	useCallback,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { cog } from '@wordpress/icons';
import classNames from 'classnames';
import { get, noop } from 'lodash';
import isEqual from 'react-fast-compare';
import getSlug from 'speakingurl';
import {
	LABEL_BY_TEMPLATE_PART_AREA,
	TEMPLATE_PARTS_AREAS,
} from '../constants';
import { DragHandle } from '../drag-handle';
import { HandledPreview } from './handled-preview';
import { MenuToggleIcon } from './menu-toggle-icon';
import { EMPTY_OBJECT } from '@kubio/constants';

const canDelete = ( { area, isPlaceholder, clientIds } ) => {
	switch ( area ) {
		case TEMPLATE_PARTS_AREAS.HEADER:
			// if we are on a placeholder or there are multiple sections ( like nav and hero ) we cannot delete
			if ( isPlaceholder || clientIds.length !== 1 ) {
				return false;
			}
			break;
		default:
			return true;
	}

	return true;
};

const DeleteButton = ( {
	onClick,
	area,
	isPlaceholder,
	clientIds,
	canRemove = true,
} ) => {
	// a block locked against removal ( its lock or the parent template lock ) has no delete button
	if ( ! canRemove || ! canDelete( { area, isPlaceholder, clientIds } ) ) {
		return null;
	}

	return (
		<Button
			isSmall
			isDestructive={ true }
			icon={ DeleteItemIcon }
			className={ 'delete-section' }
			onClick={ onClick }
			showTooltip
			tooltipPosition={ 'top left' }
			label={ __( 'Remove', 'kubio' ) }
		/>
	);
};

const SettingsPopover = ( { setIsOpen, isOpen, clientId } ) => {
	const buttonRef = useRef();

	const blockAnchorsRef = useRef( [] );

	const { name, anchor, isKubioBlock, currentAnchors, blockAttributes } =
		useSelect(
			( select ) => {
				const {
					getBlockAttributes,
					getBlockName,
					getClientIdsWithDescendants,
					getBlock,
				} = select( 'core/block-editor' );

				const attributes =
					getBlockAttributes( clientId ) || EMPTY_OBJECT;

				const currentPageIds = getClientIdsWithDescendants()
					.map( ( cId ) => {
						if ( cId === clientId ) {
							return null;
						}

						const block = getBlock( cId );
						return block?.attributes?.anchor || null;
					} )
					.filter( Boolean );

				if ( ! isEqual( blockAnchorsRef.current, currentPageIds ) ) {
					blockAnchorsRef.current = currentPageIds;
				}

				return {
					name: get( attributes, 'attrs.name', '' ),
					anchor: get( attributes, 'anchor', '' ),
					isKubioBlock: isGutentagPrefixed(
						getBlockName( clientId )
					),
					currentAnchors: blockAnchorsRef.current,
					blockAttributes: attributes,
				};
			},
			[ clientId ]
		);

	const { updateBlockAttributes } = useDispatch( 'core/block-editor' );

	const [ localAnchor, setLocalAnchor ] = useState( anchor );

	const updateBlockName = useCallback(
		( nextName ) => {
			if ( ! nextName ) {
				nextName = __( 'Section', 'kubio' );
			}

			const nextAnchorBase = nextName ? getSlug( nextName ) : '';
			let nextAnchor = nextAnchorBase;
			let index = 1;

			while ( currentAnchors.includes( nextAnchor ) ) {
				nextAnchor = `${ nextAnchorBase }-${ index }`;
				index++;
			}

			const updates = {
				anchor: nextAnchor,
				attrs: {
					...blockAttributes?.attrs,
					name: nextName,
				},
			};

			setLocalAnchor( nextAnchor );
			updateBlockAttributes( clientId, updates );
		},
		[
			blockAttributes?.attrs,
			clientId,
			currentAnchors,
			updateBlockAttributes,
		]
	);
	const updateBlockAnchor = useCallback(
		( nextAnchorBase ) => {
			if ( ! nextAnchorBase ) {
				nextAnchorBase = getSlug( name ) || 'section';
			} else {
				nextAnchorBase = getSlug( nextAnchorBase );
			}

			let nextAnchor = nextAnchorBase;
			let index = 1;

			while ( currentAnchors.includes( nextAnchor ) ) {
				nextAnchor = `${ nextAnchorBase }-${ index }`;
				index++;
			}

			const updates = {
				anchor: nextAnchor,
			};
			setLocalAnchor( nextAnchor );
			updateBlockAttributes( clientId, updates );
		},
		[ clientId, currentAnchors, name, updateBlockAttributes ]
	);

	if ( ! isKubioBlock ) {
		return null;
	}

	return (
		<>
			<Button
				className={ classNames( 'kubio-section-item__settings-toggle', {
					'is-open': isOpen,
				} ) }
				icon={ cog }
				showTooltip
				tooltipPosition={ 'top left' }
				label={ __( 'Section Settings', 'kubio' ) }
				ref={ buttonRef }
			/>
			{ /* a settings popover: the medium width and the shared padding ( KubioPopup alone has neither, the fields
			shrank to their labels ) */ }
			<KubioPopover
				className="kubio-options-popover kubio-section-item__settings-popover"
				anchorRef={ buttonRef }
				buttonRef={ buttonRef }
				// the popup toggles on the button by itself: the open state follows it ( a toggle of its own on the
				// button's click went out of step, the name bar stayed after the cog closed it, 62553 )
				onOpen={ () => setIsOpen( true ) }
				onClose={ () => setIsOpen( false ) }
			>
				<BaseControl>
					<InputControl
						label={ __( 'Section name', 'kubio' ) }
						value={ name }
						onChange={ updateBlockName }
					/>
				</BaseControl>
				<BaseControl>
					<InputControl
						label={ __( 'HTML Anchor ( id )', 'kubio' ) }
						value={ localAnchor }
						onChange={ ( v ) => setLocalAnchor( v ) }
						onBlur={ () => updateBlockAnchor( localAnchor ) }
					/>
				</BaseControl>
			</KubioPopover>
		</>
	);
};

const SectionControls = ( {
	clientIds,
	area,
	setIsSettingsOpen,
	isSettingsOpen,
	containerRef,
	setIsMenuPopoverOpen,
} ) => {
	const clientId = clientIds[ 0 ];

	const { removeBlocks } = useDispatch( 'core/block-editor' );
	const { isKubioBlock, isPlaceholder, canRemove, isNavigation } = useSelect(
		( select ) => {
			if ( clientIds.length !== 1 ) {
				return EMPTY_OBJECT;
			}

			const { getBlock, canRemoveBlock } = select( 'core/block-editor' );
			const block = getBlock( clientIds[ 0 ] );

			if ( ! block ) {
				return {
					isKubioBlock: false,
					isPlaceholder: false,
					canRemove: false,
				};
			}

			return {
				canRemove: canRemoveBlock( clientIds[ 0 ] ),
				isKubioBlock: isGutentagPrefixed( block.name ),
				isNavigation: block.name === 'kubio/navigation',
				isPlaceholder: get(
					block,
					'attributes.attrs.isPlaceholder',
					false
				),
			};
		},
		[ clientIds ]
	);

	const onRemove = useCallback( () => {
		removeBlocks( [ clientId ], false );
	}, [ clientId, removeBlocks ] );

	if ( clientIds.length !== 1 ) {
		return null;
	}

	// dataHelper

	return (
		<>
			<DeleteButton
				onClick={ onRemove }
				area={ area }
				isPlaceholder={ isPlaceholder }
				clientIds={ clientIds }
				canRemove={ canRemove }
			/>

			{ isKubioBlock && ! isPlaceholder && (
				<>
					{ /* A menu link to the navigation itself makes no sense */ }
					{ ! isNavigation && (
						<MenuToggleIcon
							clientId={ clientId }
							containerRef={ containerRef }
							onPopoverVisibilityChange={ setIsMenuPopoverOpen }
						/>
					) }
					{
						<SettingsPopover
							isOpen={ isSettingsOpen }
							setIsOpen={ setIsSettingsOpen }
							clientId={ clientId }
						/>
					}
				</>
			) }
		</>
	);
};

const SectionName = ( { clientIds, area, hasDragHandle } ) => {
	const sectionName = useSelect(
		( select ) => {
			if ( clientIds.length !== 1 ) {
				return (
					LABEL_BY_TEMPLATE_PART_AREA[ area ] ||
					__( 'Section', 'kubio' )
				);
			}

			const clientId = clientIds[ 0 ];

			const { getBlockAttributes, getBlockName } =
				select( 'core/block-editor' );
			const attributes = getBlockAttributes( clientId ) || {};
			const isKubioBlock = isGutentagPrefixed( getBlockName( clientId ) );

			if ( ! isKubioBlock ) {
				return getBlockName( clientId ) || __( 'Block', 'kubio' );
			}

			return get( attributes, 'attrs.name', __( 'Section', 'kubio' ) );
		},
		[ area, clientIds ]
	);

	return (
		<Tooltip text={ sectionName }>
			<span
				className={ classNames(
					'kubio-page-section-item__section-name',
					{ 'with-handle': hasDragHandle }
				) }
			>
				{ sectionName }
			</span>
		</Tooltip>
	);
};

export const ListItem = forwardRef(
	(
		{
			id,
			area,
			style,
			clientIds,
			isNext = false,
			isPrev = false,
			showHandle,
			selectableClientId,
			hideControls = false,
		},
		ref
	) => {
		const { selectBlock } = useDispatch( 'core/block-editor' );

		const nodeRef = useRef();
		const containerRef = useMergeRefs( [ nodeRef, ref ] );

		const selectionClientId = selectableClientId;

		const ownerDocument = useBlocksOwnerDocument();

		const focusSection = useCallback( () => {
			scrollIntoView(
				ownerDocument.querySelector(
					`[data-block="${ selectionClientId }"]`
				),
				{
					block: 'center',
					smooth: true,
					onScrollEnd: () => {
						selectBlock( selectionClientId );
					},
				}
			);
		}, [ ownerDocument, selectBlock, selectionClientId ] );

		const [ isSettingsOpen, setIsSettingsOpen ] = useState( false );
		const [ isMenuPopoverOpen, setIsMenuPopoverOpen ] = useState( false );

		const onMouseOver = useCallback( () => {
			if ( nodeRef.current ) {
				nodeRef.current.classList.add( 'is-hovered' );
			}
		}, [] );

		const onMouseOut = useCallback( () => {
			if ( nodeRef.current ) {
				nodeRef.current.classList.remove( 'is-hovered' );
			}
		}, [] );

		const dataProps = useMemo( () => {
			return {
				'data-is-next': isNext ? true : undefined,
				'data-is-prev': isPrev ? true : undefined,
			};
		}, [ isNext, isPrev ] );

		return (
			<div
				ref={ containerRef }
				onMouseOver={ onMouseOver }
				onMouseOut={ onMouseOut }
				role="button"
				tabIndex={ 0 }
				onFocus={ noop }
				onBlur={ noop }
				className={ classNames( 'kubio-page-section-item', {
					'is-focused': isSettingsOpen || isMenuPopoverOpen,
				} ) }
				style={ style }
				{ ...dataProps }
			>
				<div className="kubio-page-section-item__controls-container">
					<div className="kubio-page-section-item__controls">
						<Flex justify="space-between" align="center">
							<FlexItem>
								<Flex align="center" gap={ 0 }>
									{ showHandle && <DragHandle id={ id } /> }
									<SectionName
										clientIds={ clientIds }
										area={ area }
										hasDragHandle={ showHandle }
									/>
								</Flex>
							</FlexItem>
							<FlexItem>
								<Flex gap={ 0 } align="center">
									{ ! hideControls && (
										<SectionControls
											clientIds={ clientIds }
											area={ area }
											isSettingsOpen={ isSettingsOpen }
											setIsSettingsOpen={
												setIsSettingsOpen
											}
											isMenuPopoverOpen={
												isMenuPopoverOpen
											}
											setIsMenuPopoverOpen={
												setIsMenuPopoverOpen
											}
											containerRef={ containerRef }
										/>
									) }
								</Flex>
							</FlexItem>
						</Flex>
					</div>
				</div>
				<HandledPreview
					clientIds={ clientIds }
					onClick={ focusSection }
					id={ id }
				/>
			</div>
		);
	}
);
