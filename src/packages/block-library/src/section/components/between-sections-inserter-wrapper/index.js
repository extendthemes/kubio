import { useThrottle } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import {
	useCallback,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from '@wordpress/element';
import { applyFilters } from '@wordpress/hooks';
import classnames from 'classnames';

const BetweenSectionsInserterFallback = () => <></>;
const BetweenSectionsInserterWrapper = ( { isHovered, clientId } ) => {
	const isDefaultEditor = useSelect( ( select ) => {
		return ! ( select( 'kubio/edit-site' ) || false );
	}, [] );

	if ( isDefaultEditor ) {
		return <></>;
	}

	return (
		<>
			<dialog
				open
				className="kubio-section-between-sections-inserter-wrapper__dialog"
			>
				<InserterSide
					area="top"
					clientId={ clientId }
					isHovered={ isHovered }
				/>
				<InserterSide
					area="bottom"
					clientId={ clientId }
					isHovered={ isHovered }
				/>
			</dialog>
		</>
	);
};

const InserterSide = ( { area, clientId, isHovered: sectionIsHovered } ) => {
	const BetweenSectionsInserter = applyFilters(
		'kubio.BetweenSectionsInserter',
		BetweenSectionsInserterFallback
	);

	const nodeInSectionRef = useRef();

	const { detectionAreaIsHovered, setDetectionAreaIsHovered } =
		useDetectionAreaIsHovered( {
			nodeInSectionRef,
			area,
			sectionIsHovered,
		} );

	const [ , setDummyState ] = useState();
	useEffect( () => {
		// eslint-disable-next-line no-restricted-syntax
		setDummyState( Math.random() );
	}, [] );

	const [ dropdownIsOpened, setDropdownIsOpened ] = useState( false );
	const [ buttonIsHovered, setButtonIsHovered ] = useState( false );
	const [ actionStarted, setActionStarted ] = useState( false );
	const onOpenDropdown = useCallback( () => {
		setDropdownIsOpened( true );
	}, [] );
	const onCloseDropdown = useCallback( () => {
		setDropdownIsOpened( false );
	}, [] );
	const showButton =
		detectionAreaIsHovered ||
		buttonIsHovered ||
		dropdownIsOpened ||
		actionStarted;

	const onActionStarted = useCallback( () => {
		setActionStarted( true );
	}, [] );

	const onActionEnded = useCallback( () => {
		setActionStarted( false );
		setDetectionAreaIsHovered( false );
	}, [ setDetectionAreaIsHovered ] );
	const insertBefore = area === 'top';

	const buttonWrapperRef = useRef();
	const isUnderToolbar = useIsUnderBlockToolbar(
		buttonWrapperRef,
		showButton,
		clientId
	);

	return (
		<>
			{ showButton && (
				<div
					ref={ buttonWrapperRef }
					className={ classnames(
						`kubio-section-between-sections-inserter-wrapper kubio-section-between-sections-inserter-wrapper--${ area }`,
						{ 'is-under-toolbar': isUnderToolbar }
					) }
				>
					<div className="kubio-section-between-sections-inserter__line" />
					<BetweenSectionsInserter
						insertBefore={ insertBefore }
						sectionClientId={ clientId }
						onMouseOver={ () => setButtonIsHovered( true ) }
						onMouseOut={ () => setButtonIsHovered( false ) }
						onDropdownOpen={ onOpenDropdown }
						onDropdownClose={ onCloseDropdown }
						onActionStarted={ onActionStarted }
						onActionEnded={ onActionEnded }
					/>
				</div>
			) }

			<div ref={ nodeInSectionRef }></div>
		</>
	);
};
/**
 * Whether the block toolbar covers the Add section button ( a selected block's toolbar sits over the button
 * and its menu; the section cog's Add section before / after does the same ). The toolbar is in the editor's document,
 * the button in the canvas iframe ( maybe scaled ): the button's box is mapped to the editor's document first. Checked
 * before the first paint ( hidden until then ) and on every frame while the button shows: a selection brings the
 * toolbar over a button already shown, a slower check let it flicker ( user, 2026-11-20 ). The toolbar's popover takes
 * a few frames to reach its place, so a selection in the section hides the button until the toolbar settles.
 *
 * @param {Object}  ref      The button wrapper's ref.
 * @param {boolean} isShown  The button shows.
 * @param {string}  clientId The section's client id.
 * @return {boolean} The toolbar covers the button.
 */
const TOOLBAR_SETTLE_MS = 200;
const useIsUnderBlockToolbar = ( ref, isShown, clientId ) => {
	// hidden until measured
	const [ isUnder, setIsUnder ] = useState( true );
	const settleUntilRef = useRef( 0 );

	// the selected block when it is the section or inside it
	const selectedInSection = useSelect(
		( select ) => {
			const { getSelectedBlockClientId, getBlockParents } =
				select( 'core/block-editor' );
			const selected = getSelectedBlockClientId();
			return selected &&
				( selected === clientId ||
					getBlockParents( selected ).includes( clientId ) )
				? selected
				: null;
		},
		[ clientId ]
	);

	useLayoutEffect( () => {
		if ( selectedInSection ) {
			settleUntilRef.current = Date.now() + TOOLBAR_SETTLE_MS;
			setIsUnder( true );
		}
	}, [ selectedInSection ] );

	useLayoutEffect( () => {
		if ( ! isShown ) {
			setIsUnder( true );
			return;
		}

		const check = () => {
			if ( Date.now() < settleUntilRef.current ) {
				setIsUnder( true );
				return;
			}
			const button = ref.current?.querySelector(
				'.kubio-between-sections-inserter'
			);
			const frame = button?.ownerDocument?.defaultView?.frameElement;
			const toolbar = frame?.ownerDocument?.querySelector(
				'.block-editor-block-contextual-toolbar'
			);
			if ( ! button || ! frame || ! toolbar ) {
				setIsUnder( false );
				return;
			}

			const frameRect = frame.getBoundingClientRect();
			const scale = frame.clientWidth
				? frameRect.width / frame.clientWidth
				: 1;
			const rect = button.getBoundingClientRect();
			const left = frameRect.left + rect.left * scale;
			const top = frameRect.top + rect.top * scale;
			const right = left + rect.width * scale;
			const bottom = top + rect.height * scale;

			const toolbarRect = toolbar.getBoundingClientRect();
			setIsUnder(
				toolbarRect.width > 0 &&
					left < toolbarRect.right &&
					right > toolbarRect.left &&
					top < toolbarRect.bottom &&
					bottom > toolbarRect.top
			);
		};

		let frame;
		const loop = () => {
			check();
			frame = window.requestAnimationFrame( loop );
		};
		loop();
		return () => window.cancelAnimationFrame( frame );
	}, [ ref, isShown ] );

	return isUnder;
};

const errorMargin = 0;
const EDGE_HOVER_PX = 20;
const useDetectionAreaIsHovered = ( {
	nodeInSectionRef,
	area,
	sectionIsHovered,
} ) => {
	const [ isAreaHovered, setAreaIsHovered ] = useState( false );

	const timeoutRef = useRef();
	const onHideArea = useCallback( () => {
		timeoutRef.current = setTimeout( () => setAreaIsHovered( false ), 300 );
	}, [] );

	useEffect( () => {
		if ( ! sectionIsHovered ) {
			onHideArea();
		}
	}, [ onHideArea, sectionIsHovered ] );

	//cleanup timeouts on unmount
	useEffect( () => {
		return () => {
			clearTimeout( timeoutRef.current );
		};
	}, [] );

	const onCheckEdge = useCallback(
		( event ) => {
			const section = nodeInSectionRef.current?.closest( '[data-kubio]' );
			if ( ! section ) {
				return false;
			}
			const sectionRect = section.getBoundingClientRect();
			if ( ! sectionRect ) {
				return;
			}
			const mouseDistanceFromEdge =
				area === 'top'
					? event.clientY - sectionRect.top
					: sectionRect.bottom - event.clientY;
			// a fixed band: a share of the height was a few px on short sections ( user, 2026-11-20 )
			const threshold = EDGE_HOVER_PX;

			setAreaIsHovered( ( prevIsHovered ) => {
				if ( mouseDistanceFromEdge <= threshold + errorMargin ) {
					if ( ! prevIsHovered ) {
						return true;
					}
				} else if ( prevIsHovered ) {
					onHideArea();
				}

				return prevIsHovered;
			} );
		},
		[ area, nodeInSectionRef, onHideArea ]
	);

	const onMouseMove = useThrottle( onCheckEdge, 300 );

	useEffect( () => {
		const section = nodeInSectionRef.current?.closest( '[data-kubio]' );

		if ( section ) {
			if ( sectionIsHovered ) {
				section?.addEventListener?.( 'mousemove', onMouseMove );
			}
			return () => {
				section?.removeEventListener?.( 'mousemove', onMouseMove );
			};
		}
	}, [ nodeInSectionRef, onMouseMove, sectionIsHovered ] );

	return {
		detectionAreaIsHovered: isAreaHovered,
		setDetectionAreaIsHovered: setAreaIsHovered,
	};
};

export { BetweenSectionsInserterWrapper };
