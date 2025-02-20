import { memo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

const ModalSidebarHeader = memo( ( { children } ) => {
	const content = children ? children : __( 'Kubio Library', 'kubio' );

	return (
		<div className="kubio-predefined-layouts__modal-layout__sidebar__header">
			<div className="kubio-predefined-layouts__modal-layout__sidebar__header__inner">
				{ content }
			</div>
		</div>
	);
} );

export { ModalSidebarHeader };
