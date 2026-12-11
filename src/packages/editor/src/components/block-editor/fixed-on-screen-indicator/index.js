import {
	FIXED_ON_SCREEN_ATTRIBUTE,
	useBlocksFixedOnScreen,
} from '@kubio/core-hooks';
import { Tooltip } from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { useLayoutEffect, useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { Icon, pin } from '@wordpress/icons';

const getFrame = ( contentRef ) =>
	contentRef.current?.ownerDocument?.defaultView?.frameElement || null;

// two lines: what it is, then what editing it does
const STICKY_TOOLTIP = (
	<span className="kubio-fixed-on-screen-indicator__tooltip-text">
		<span>{ __( 'Sticky menu', 'kubio' ) }</span>
		<span>
			{ __(
				'Shown while the page is scrolled. The changes you make to it now apply to its sticky look.',
				'kubio'
			) }
		</span>
	</span>
);

/**
 * The mark of one block fixed on the screen: a tab in the gutter on the left of the page, as tall as the fixed part
 * ( it follows the canvas while it moves or scales ). A click selects the block it belongs to.
 *
 * @param {Object} props
 * @param {string} props.clientId   The block that is fixed on the screen ( the navigation section )
 * @param {Object} props.contentRef The canvas content ref
 */
const Indicator = ( { clientId, contentRef } ) => {
	const ref = useRef();
	const navigationClientId = useSelect(
		( select ) =>
			select( 'core/block-editor' ).getBlockRootClientId( clientId ),
		[ clientId ]
	);
	const { selectBlock } = useDispatch( 'core/block-editor' );

	useLayoutEffect( () => {
		let frameId;
		const update = () => {
			frameId = window.requestAnimationFrame( update );
			const indicator = ref.current;
			const frame = getFrame( contentRef );
			const element = frame?.contentDocument?.querySelector(
				`[${ FIXED_ON_SCREEN_ATTRIBUTE }="${ clientId }"]`
			);
			if ( ! indicator || ! element ) {
				if ( indicator ) {
					indicator.style.visibility = 'hidden';
				}
				return;
			}

			const frameRect = frame.getBoundingClientRect();
			const scale = frameRect.width / frame.offsetWidth || 1;
			const rect = element.getBoundingClientRect();
			indicator.style.visibility = '';
			indicator.style.setProperty(
				'--kubio-fixed-indicator-left',
				`${ frameRect.left }px`
			);
			indicator.style.setProperty(
				'--kubio-fixed-indicator-top',
				`${ frameRect.top + Math.max( 0, rect.top ) * scale }px`
			);
			indicator.style.setProperty(
				'--kubio-fixed-indicator-height',
				`${ rect.height * scale }px`
			);
		};
		update();
		return () => window.cancelAnimationFrame( frameId );
	}, [ clientId, contentRef ] );

	return (
		<Tooltip
			text={ STICKY_TOOLTIP }
			placement="right"
			className="kubio-fixed-on-screen-indicator__tooltip"
		>
			<button
				ref={ ref }
				type="button"
				className="kubio-fixed-on-screen-indicator"
				aria-label={ __( 'Sticky menu', 'kubio' ) }
				onClick={ () => selectBlock( navigationClientId || clientId ) }
			>
				<Icon icon={ pin } size={ 16 } />
			</button>
		</Tooltip>
	);
};

/**
 * The canvas marks for the blocks that show a part of them fixed on the screen ( the navigation in its sticky state ):
 * they run only while there is one.
 *
 * @param {Object} props
 * @param {Object} props.contentRef The canvas content ref
 */
export const FixedOnScreenIndicators = ( { contentRef } ) => {
	const blocks = useBlocksFixedOnScreen();
	return blocks.map( ( clientId ) => (
		<Indicator
			key={ clientId }
			clientId={ clientId }
			contentRef={ contentRef }
		/>
	) );
};
