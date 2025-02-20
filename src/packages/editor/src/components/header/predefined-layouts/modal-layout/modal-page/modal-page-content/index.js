import { memo } from '@wordpress/element';

const ModalPageContent = memo( ( { children } ) => {
	return <>{ children }</>;
} );

// ModalPageContent.Title = ModalPageContentTitle;

export { ModalPageContent };
