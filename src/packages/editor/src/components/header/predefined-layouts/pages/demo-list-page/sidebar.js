import { ModalLayout, PredefinedLayoutsSidebarTop } from '../../modal-layout';
import { SearchInput } from '../../common/search-input';
import { CategoriesList } from '../../common/categories-list';
import { useModalPages } from '../page-renderer/use-modal-pages';
import { Notice } from '@wordpress/components';
import { memo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

const Sidebar = memo(
	( { searchPlaceholder = __( 'Find a starter site…', 'kubio' ) } ) => {
		// what a pick does when the library was opened for it ( the page's `notice` param, e.g. a header's navigation )
		const { initialParams, activePage } = useModalPages() || {};
		const notice = initialParams?.[ activePage ]?.notice;

		return (
			<ModalLayout.Sidebar>
				<ModalLayout.Sidebar.Header />
				<ModalLayout.Sidebar.Content>
					<PredefinedLayoutsSidebarTop.Slot />
					<SearchInput placeholder={ searchPlaceholder } />
					{ notice && (
						<Notice
							className="kubio-predefined-layouts__sidebar-notice"
							status="info"
							isDismissible={ false }
						>
							{ notice }
						</Notice>
					) }
					<CategoriesList />
				</ModalLayout.Sidebar.Content>
			</ModalLayout.Sidebar>
		);
	}
);

export { Sidebar };
