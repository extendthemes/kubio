import { memo } from '@wordpress/element';
import { DemoPartsListPage } from './demo-parts-list-page';

import {
	DemoSitesDataContextWrapper,
	FilteredListWrapper,
} from '../../contexts';
import { DemoPartsListWrapper } from './demo-parts-list-wrapper';

const DemoPartsListPageWithContext = memo( ( props ) => {
	return (
		<DemoSitesDataContextWrapper>
			<DemoPartsListWrapper>
				<FilteredListWrapper>
					<DemoPartsListPage { ...props } />
				</FilteredListWrapper>
			</DemoPartsListWrapper>
		</DemoSitesDataContextWrapper>
	);
} );

export { DemoPartsListPageWithContext };
