import { EMPTY_OBJECT } from '@kubio/constants';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';
import { find, get } from 'lodash';
import isEqual from 'react-fast-compare';
import { useEffectsToolbarPanelState } from './contexts';

const FancyWrapper = ( { WrapperComponent, ...props } ) => {
	const { isSelected, fancy } = props;

	const [ isEditing, setIsEditing ] = useState( isSelected );

	const { clientId } = props;

	const fancyRef = useRef( fancy );

	useEffect( () => {
		if ( isEqual( fancyRef.current, fancy ) ) {
			return;
		}
		fancyRef.current = fancy;
		setIsEditing( false );
	}, [ fancy, setIsEditing ] );

	const { state: toolbarPanelIsOpen } = useEffectsToolbarPanelState();

	useEffect( () => {
		const onSidebarClick = ( event ) => {
			// a canvas click copied on the iframe ( WP 7.2 bubbling ) is not a sidebar click
			if ( ! isSelected || event.iframeEvent ) {
				return;
			}

			const node = event.target;
			let isPopover = !! node.closest( '.components-popover' );

			let isToolbar = node.closest(
				'.block-editor-block-contextual-toolbar'
			);

			// when the user clicks the effects button we should close the richText to display the effects
			if (
				isToolbar &&
				node.closest( '.kubio-effects-popover-button' )
			) {
				isToolbar = false;
				// because the toolbar is a popover we should mark the popover flag too
				isPopover = false;
			}

			// if we are in the effects popover we should close the rich text to display the effects
			if (
				isPopover &&
				node.closest( '.kubio-effects-popover-popover' )
			) {
				isPopover = false;
			}

			//sometimes the popovers are closed the function is called and the node is not on page anymore.
			const isMissingNode = ! document.body.contains( node );

			//if the user clicked the toolbar continue
			if ( isToolbar || isPopover || isMissingNode ) {
				return;
			}

			setIsEditing( false );
		};

		document.addEventListener( 'click', onSidebarClick );

		return () => {
			document.removeEventListener( 'click', onSidebarClick );
		};
	}, [ isSelected, setIsEditing ] );

	const onMouseMove = useCallback( () => {
		setIsEditing( true );
	}, [ setIsEditing ] );

	// hasMultiSelection was added to fix: Block toolbar dissapeared after text from different blocks is selected at the same time.
	const multipleSelectionIncludesBlock = useSelect(
		( select ) => {
			const { hasMultiSelection, getMultiSelectedBlocks } =
				select( 'core/block-editor' );
			const includesBlock = !! find( getMultiSelectedBlocks(), {
				clientId,
			} );

			return hasMultiSelection() && includesBlock;
		},
		[ clientId ]
	);

	let showRichText =
		( isSelected && isEditing ) || multipleSelectionIncludesBlock;

	if ( showRichText && toolbarPanelIsOpen ) {
		showRichText = false;
	}

	return (
		<WrapperComponent
			showRichText={ showRichText }
			fancyOnMouseMove={ onMouseMove }
			{ ...props }
		/>
	);
};

const withFancyTitle = createHigherOrderComponent(
	( WrapperComponent ) => ( props ) => {
		const { fancy, hasEffect } = useMemo( () => {
			const fancyValue = props.dataHelper.getProp(
				'fancy',
				EMPTY_OBJECT
			);
			// const effectStyle = props.dataHelper.getProp( 'fancy.typeStyle' );
			const effectStyle = get( fancyValue, 'typeStyle', 'none' );

			return {
				fancy: fancyValue,
				hasEffect: effectStyle && effectStyle !== 'none',
			};
		}, [ props.dataHelper ] );

		if ( ! hasEffect ) {
			return <WrapperComponent { ...props } />;
		}

		return (
			<FancyWrapper
				{ ...props }
				fancy={ fancy }
				WrapperComponent={ WrapperComponent }
			/>
		);
	},
	'withFancyTitle'
);

export { withFancyTitle };
