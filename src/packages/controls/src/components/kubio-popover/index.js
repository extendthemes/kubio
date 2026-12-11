import { forwardRef } from '@wordpress/element';
import classnames from 'classnames';
import { KubioPopup } from '../kubio-popup';

/**
 * The kubio popover: one component for the popovers of the controls, like KubioPanelBody for the panels.
 * KubioPopup does the behaviour ( the anchor button opens / closes it, click outside, nested popups, flip and shift
 * to stay in the viewport ), KubioPopover adds the look: the `kubio-popover` class, a fixed width from a size and the
 * shared padding ( `--kubio-popover-padding`, more in the kubio editor ).
 *
 * @param {Object}                          props
 * @param {'small'|'medium'|'large'|'auto'} props.size      the whole width, the padding included: small 260px
 *                                                          ( color pickers ), medium 300px ( most settings ), large
 *                                                          380px ( tabs, link settings, item lists ), auto: the
 *                                                          content decides
 * @param {number|string}                   props.width     a width instead of the size ( e.g. 280 or '20rem' )
 * @param {string}                          props.className extra classes
 * @param {import('react').ReactNode}       props.children  the content
 * @param {import('react').Ref}             ref             open / close / toggle ( see KubioPopup )
 */
function KubioPopover_(
	{ size = 'medium', width, className, children, ...props },
	ref
) {
	// the width prop sets the width, like a size
	const style = width
		? {
				'--kubio-popover-width':
					typeof width === 'number' ? `${ width }px` : width,
		  }
		: undefined;

	return (
		<KubioPopup
			ref={ ref }
			className={ classnames(
				'kubio-popover',
				{ [ `kubio-popover--${ size }` ]: ! width && size !== 'auto' },
				className
			) }
			{ ...props }
		>
			<div className="kubio-popover__content" style={ style }>
				{ children }
			</div>
		</KubioPopup>
	);
}

export const KubioPopover = forwardRef( KubioPopover_ );
