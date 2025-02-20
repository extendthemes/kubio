import { memo } from '@wordpress/element';

const ModalSidebarFooter = memo( ( { children } ) => {
	return (
		<div className="kubio-predefined-layouts__modal-layout__sidebar__footer">
			{ children }
		</div>
	);
} );

export { ModalSidebarFooter };
