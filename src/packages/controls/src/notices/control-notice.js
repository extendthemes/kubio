import { BaseControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import classnames from 'classnames';

// the label each status shows when none is given
const STATUS_LABELS = {
	info: __( 'Note:', 'kubio' ),
	success: __( 'Done:', 'kubio' ),
	warning: __( 'Warning:', 'kubio' ),
	error: __( 'Error:', 'kubio' ),
};

/**
 * A notice under a control.
 *
 * @param {Object}  props
 * @param {string}  props.status    info ( the default ), success, warning or error: the notice's color
 * @param {boolean} props.showLabel show the label above the content
 * @param {string}  props.label     the label, by default the status's ( "Note:", "Error:"… )
 * @param {*}       props.content   the message
 */
const ControlNotice = ( {
	status = 'info',
	showLabel = true,
	label,
	content = '',
	...rest
} ) => {
	const known = STATUS_LABELS[ status ] ? status : 'info';
	return (
		<BaseControl { ...rest }>
			<div
				className={ classnames(
					'h-control-notice',
					`h-control-notice--${ known }`
				) }
				role={ known === 'error' ? 'alert' : undefined }
			>
				{ showLabel && (
					<span className="h-control-notice__label">
						{ label ?? STATUS_LABELS[ known ] }
					</span>
				) }
				<div className={ 'h-control-notice__content' }>{ content }</div>
			</div>
		</BaseControl>
	);
};

export { ControlNotice };
