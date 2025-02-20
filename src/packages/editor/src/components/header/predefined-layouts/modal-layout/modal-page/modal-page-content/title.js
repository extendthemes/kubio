import { memo } from '@wordpress/element';

const ModalPageContentTitle = memo( ( { children } ) => {
	return (
		<div className="kubio-predefined-layouts__modal-layout__list__title">
			{ children }
		</div>
	);
} );

export { ModalPageContentTitle };
