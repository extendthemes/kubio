import {
	isKubioEditor,
	useIsBlockPreview,
	useIsHovered,
	useTemplatePartLock,
} from '@kubio/core';
import { useInstanceId, useMergeRefs } from '@wordpress/compose';
import { useDispatch, useSelect } from '@wordpress/data';
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';
import classNames from 'classnames';
import { isFunction } from 'lodash';
import { TemplateLockPopup } from '../template-lock-popup';

const preventDefaults = ( event ) => {
	event.preventDefault();
	event.stopPropagation();
};

const calculatePosition = ( element ) => {
	if ( ! element ) {
		return 'center center';
	}
	const rect = element.getBoundingClientRect();
	const pageHeight =
		element.ownerDocument.documentElement.getBoundingClientRect().height;
	if ( rect.height >= 400 ) {
		return 'bottom center';
	}

	// is at the document end
	if ( rect.top + rect.height + 10 >= pageHeight ) {
		return 'top center';
	}

	return 'top center';
};

const initialContext = {
	overlayModal: <></>,
	containerClass: '',
	containerRef: null,
	containerEvents: {},
};

const TemplateOverlayContext = createContext( initialContext );

/**
 *
 * @return {import('react').Context<{}>} The context object.
 */
export const useTemplateOverlayContext = () => {
	return useContext( TemplateOverlayContext );
};

const TemplatePartOverlayBase = ( props ) => {
	const { templatePart, children, clientId } = props;

	const { isUnlocked } = useTemplatePartLock( templatePart );
	const [ isHovered, setIsHovered ] = useState( false );
	const [ isMaskVisible, setIsMaskVisible ] = useState( false );
	const [ isWizardShown, setIsWizardShown ] = useState( false );
	const [ position, setPosition ] = useState( 'center center' );
	const [ isPopoverActive, setIsPopoverActive ] = useState( false );

	const { isSelected, isDescendantSelected, currentPostTypeIsTemplatePart } =
		useSelect(
			( select ) => {
				const { getSelectedBlockClientId, getBlockParents } =
					select( 'core/block-editor' );
				const selectedClientId = getSelectedBlockClientId();

				const selectedBlockParents =
					getBlockParents( selectedClientId );
				return {
					isSelected: selectedClientId === clientId,
					isDescendantSelected:
						selectedBlockParents?.includes( clientId ),
					currentPostTypeIsTemplatePart:
						select( 'core/editor' ).getCurrentPostType() ===
						'wp_template_part',
				};
			},
			[ clientId ]
		);

	const { clearSelectedBlock } = useDispatch( 'core/block-editor' );

	useEffect( () => {
		if ( isUnlocked ) {
			return;
		}

		if ( isSelected || isDescendantSelected ) {
			setIsPopoverActive( true );
			clearSelectedBlock();
		}
	}, [ isSelected, isDescendantSelected, clearSelectedBlock, isUnlocked ] );

	const instanceId = useInstanceId(
		TemplatePartOverlayBase,
		'kubio-template-part-overlay'
	);

	const onHoverChanged = useCallback( ( nextHoverState ) => {
		setIsHovered( nextHoverState );
	}, [] );

	const calculatePositionRef = useCallback( ( el ) => {
		if ( el ) {
			const newPosition = calculatePosition( el );
			setPosition( newPosition );
		}
	}, [] );

	const popoverRef = useMergeRefs( [
		useIsHovered( onHoverChanged, false ),
	] );

	const enableLockOverlayMask = useCallback( ( event ) => {
		preventDefaults( event );
		setIsMaskVisible( true );
	}, [] );

	const enableLockPopover = useCallback(
		( event ) => {
			enableLockOverlayMask( event );
			setIsPopoverActive( true );
		},
		[ enableLockOverlayMask ]
	);

	const containerMergedRef = useMergeRefs( [
		useIsHovered( onHoverChanged, false ),
		calculatePositionRef,
	] );

	const context = useMemo( () => {
		let nextContext = initialContext;

		const skipOverlay =
			isUnlocked || ! isKubioEditor() || currentPostTypeIsTemplatePart;

		const isActive = isHovered || isWizardShown;
		// the template wizard ( Edit for this page only ) is a modal inside the popup: it covers the canvas, so the
		// header is no longer hovered; tied to the hover, the popup and the wizard unmounted and came back in a loop.
		// While the wizard is open the popup stays, whatever the hover.
		const showPopover = isWizardShown || ( isHovered && isPopoverActive );

		if ( ! skipOverlay ) {
			nextContext = {};
			nextContext.containerClass = classNames(
				'h-template-part-overlay__container',
				{
					'h-template-part-overlay__container--active': isActive,
				}
			);

			nextContext.containerRef = containerMergedRef;
			nextContext.containerEvents = {
				onClick: preventDefaults,
				onMouseDown: preventDefaults,
				onMouseUp: enableLockPopover,
				onDoubleClick: enableLockPopover,
			};

			nextContext.overlayModal = (
				<>
					<div
						className={ classNames(
							'h-template-part-overlay__mask',
							{
								'h-template-part-overlay__mask--visible':
									isMaskVisible,
							}
						) }
					></div>
					{ showPopover && (
						<div className="h-template-part-overlay__controls">
							<TemplateLockPopup
								displayPopover={
									isPopoverActive || isWizardShown
								}
								position={ position }
								instanceId={ instanceId }
								{ ...props }
								isWizardShown={ isWizardShown }
								setIsWizardShown={ setIsWizardShown }
								onClose={ () => setIsPopoverActive( false ) }
								containerRef={ popoverRef }
							/>
						</div>
					) }
				</>
			);
		}

		return nextContext;
	}, [
		containerMergedRef,
		currentPostTypeIsTemplatePart,
		enableLockPopover,
		instanceId,
		isHovered,
		isMaskVisible,
		isPopoverActive,
		isUnlocked,
		isWizardShown,
		popoverRef,
		position,
		props,
	] );

	return (
		<TemplateOverlayContext.Provider value={ context }>
			{ children }
		</TemplateOverlayContext.Provider>
	);
};

const TemplatePartOverlay = ( props ) => {
	const isBlockPreview = useIsBlockPreview();

	if ( isBlockPreview ) {
		return isFunction( props.children )
			? props.children( false, <></> )
			: props.children;
	}

	return <TemplatePartOverlayBase { ...props } />;
};

export { TemplatePartOverlay };
