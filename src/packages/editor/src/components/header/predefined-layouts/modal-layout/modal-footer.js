import { memo } from '@wordpress/element';

const ModalFooter = memo( ( { children } ) => {
	return (
		<div className="kubio-predefined-layouts__modal-layout__list__footer">
			{ children }
		</div>
	);
} );

export { ModalFooter };
