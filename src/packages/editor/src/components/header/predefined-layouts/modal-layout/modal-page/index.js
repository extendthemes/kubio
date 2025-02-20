import { memo } from '@wordpress/element';

const ModalPage = memo( ( { children } ) => {
	return <div>{ children }</div>;
} );

// ModalPage.Content = ModalPageContent;
// ModalPage.Footer = ModalPageFooter;

export { ModalPage };
