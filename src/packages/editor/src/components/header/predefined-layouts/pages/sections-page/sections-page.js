import { ModalLayout } from '../../modal-layout';
import { Content } from './content';
import { memo } from '@wordpress/element';
import { Sidebar } from '../demo-list-page/sidebar';
import { useFilteredList } from '../../contexts';
import { __ } from '@wordpress/i18n';
import { EmptyContent } from './empty-content';
const SectionsPage = memo( ( props ) => {
	const { list } = useFilteredList();
	const isLoading = ! window.kubioPatternsRegistered;
	return (
		<>
			<ModalLayout
				{ ...props }
				className="kubio-predefined-layouts__sections-page"
				isLoading={ isLoading }
				items={ list }
				sidebar={
					<Sidebar
						searchPlaceholder={ __( 'Find a section…', 'kubio' ) }
					/>
				}
				pageContent={ <Content /> }
				EmptyContentComponent={ EmptyContent }
			/>
		</>
	);
} );

export { SectionsPage };
