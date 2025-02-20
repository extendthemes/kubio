import { memo } from '@wordpress/element';

const ModalSidebarContent = memo( ( { children } ) => {
	return (
		<div className="kubio-predefined-layouts__modal-layout__sidebar__content">
			{ children }
		</div>
	);
} );

export { ModalSidebarContent };
