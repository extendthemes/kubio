import { memo } from '@wordpress/element';
import { DemoListPage } from './demo-list-page';
import {
	DemoSitesDataContextWrapper,
	FilteredListWrapper,
} from '../../contexts';

import { DemoSitesListWrapper } from './demo-sites-list-wrapper';

const DemoListPageWithContext = memo( ( props ) => {
	return (
		<DemoSitesDataContextWrapper>
			<DemoSitesListWrapper>
				<FilteredListWrapper>
					<DemoListPage { ...props } />
				</FilteredListWrapper>
			</DemoSitesListWrapper>
		</DemoSitesDataContextWrapper>
	);
} );

export { DemoListPageWithContext };
