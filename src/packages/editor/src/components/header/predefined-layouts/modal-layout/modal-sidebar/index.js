import { memo } from '@wordpress/element';
import classnames from 'classnames';
import { createSlotFill } from '@wordpress/components';
import { ModalSidebarHeader } from './modal-sidebar-header';
import { ModalSidebarContent } from './modal-sidebar-content';
import { ModalSidebarFooter } from './modal-sidebar-footer';

const PredefinedLayoutsSidebarTop = createSlotFill(
	'PredefinedLayoutsSidebarTop'
);

const ModalSidebar = memo( ( { children, className } ) => {
	return (
		<div
			className={ classnames(
				'kubio-predefined-layouts__modal-layout__sidebar',
				className
			) }
		>
			{ children }
		</div>
	);
} );
ModalSidebar.Header = ModalSidebarHeader;
ModalSidebar.Content = ModalSidebarContent;
ModalSidebar.Footer = ModalSidebarFooter;

export { ModalSidebar, PredefinedLayoutsSidebarTop };
export * from './modal-sidebar-header';
export * from './modal-sidebar-content';
export * from './modal-sidebar-footer';
