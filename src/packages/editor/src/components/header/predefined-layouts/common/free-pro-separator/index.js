import { memo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import classnames from 'classnames';

const FreeProSeparator = memo(
	( { label = __( 'PRO', 'kubio' ), className } ) => {
		return (
			<div
				className={ classnames(
					'kubio-predefined-layouts__free-pro-separator',
					className
				) }
			>
				{ label }
				<div className="kubio-predefined-layouts__free-pro-separator__line" />
			</div>
		);
	}
);

export { FreeProSeparator };
