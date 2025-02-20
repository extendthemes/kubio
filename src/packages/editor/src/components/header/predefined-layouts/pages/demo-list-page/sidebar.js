import { ModalLayout, PredefinedLayoutsSidebarTop } from '../../modal-layout';
import { SearchInput } from '../../common/search-input';
import { CategoriesList } from '../../common/categories-list';
import { memo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

const Sidebar = memo(
	( { searchPlaceholder = __( 'Find a starter site…', 'kubio' ) } ) => {
		return (
			<ModalLayout.Sidebar>
				<ModalLayout.Sidebar.Header />
				<ModalLayout.Sidebar.Content>
					<PredefinedLayoutsSidebarTop.Slot />
					<SearchInput placeholder={ searchPlaceholder } />
					<CategoriesList />
				</ModalLayout.Sidebar.Content>
			</ModalLayout.Sidebar>
		);
	}
);

export { Sidebar };
