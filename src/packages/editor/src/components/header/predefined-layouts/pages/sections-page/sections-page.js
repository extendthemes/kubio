import { ModalLayout } from '../../modal-layout';
import { Content } from './content';
import { memo } from '@wordpress/element';
import { Sidebar } from '../demo-list-page/sidebar';
import { useFilteredList } from '../../contexts';
import { __ } from '@wordpress/i18n';
import { EmptyContent } from './empty-content';
import { useModalPages } from '../../pages';
import classnames from 'classnames';
const SectionsPage = memo( ( props ) => {
	const { list } = useFilteredList();
	const isLoading = ! window.kubioPatternsRegistered;
	// Swap navigation: the designs' pictures cropped to their navigation
	const { initialParams, activePage } = useModalPages();
	const navigationsOnly = !! initialParams?.[ activePage ]?.navigationsOnly;
	return (
		<>
			<ModalLayout
				{ ...props }
				className={ classnames(
					'kubio-predefined-layouts__sections-page',
					{
						'kubio-predefined-layouts__sections-page--navigations':
							navigationsOnly,
					}
				) }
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
