import { Button, Icon } from '@wordpress/components';
import { close } from '@wordpress/icons';
import { __ } from '@wordpress/i18n';
import { useModalPages } from '../pages/page-renderer';
import { memo } from '@wordpress/element';
import classnames from 'classnames';
import { KubioLoader } from '@kubio/icons';
import { ModalSidebar, PredefinedLayoutsSidebarTop } from './modal-sidebar';
import { ModalPage } from './modal-page';
import { ModalPagesSwitcher } from './modal-pages-switcher';
import { ModalPageContent } from './modal-page/modal-page-content/index';
import { ModalPageContentTitle } from './modal-page/modal-page-content/title';
import { ModalPageFooter } from './modal-page/modal-page-footer';
import { EmptyContent } from './empty-content';
import { LoadingContent } from './loading-content';
const ModalLayout = memo(
	( {
		items,
		sidebar,
		pageContent,
		pageFooter,
		className,
		isLoading = false,
		emptyContent,
		EmptyContentComponent = EmptyContent,
	} ) => {
		const { onClose } = useModalPages();
		let listContent;

		/**
		 * In some pages we don't want to show a list so if we dont have an array of items show the content directly
		 */
		if ( Array.isArray( items ) ) {
			const nrOfItems = items?.length;
			const isEmpty = ! nrOfItems;
			if ( isLoading ) {
				listContent = <LoadingContent />;
			} else if ( isEmpty ) {
				listContent = (
					<EmptyContentComponent>
						{ emptyContent }
					</EmptyContentComponent>
				);
			} else {
				listContent = pageContent;
			}
		} else {
			listContent = pageContent;
		}

		return (
			<div
				className={ classnames(
					'kubio-predefined-layouts__modal-layout',
					className
				) }
			>
				{ sidebar }
				<div className="kubio-predefined-layouts__modal-layout__list__container">
					<div className="kubio-predefined-layouts__modal-layout__header">
						<ModalPagesSwitcher />
						<Button
							className="kubio-predefined-layouts__modal-layout__close"
							onClick={ onClose }
							icon={ close }
							size={ 12 }
							label={ __( 'Close', 'kubio' ) }
						/>
					</div>
					<div className="kubio-predefined-layouts__modal-layout__list">
						<div className="kubio-predefined-layouts__modal-layout__list__left-gradient" />
						{ listContent }
					</div>
					{ pageFooter }
				</div>
			</div>
		);
	}
);

ModalLayout.Page = ModalPage;
ModalLayout.Page.Content = ModalPageContent;
ModalLayout.Page.Footer = ModalPageFooter;
ModalLayout.Page.Content.Title = ModalPageContentTitle;
ModalLayout.Sidebar = ModalSidebar;

export { ModalLayout, PredefinedLayoutsSidebarTop };
