import { memo, useState } from '@wordpress/element';
import { SectionsPage } from './sections-page';
import { FilteredListWrapper } from '../../contexts';

import { SectionsPageWrapper } from './sections-page-wrapper';
import { useModalPages } from '../../pages';
import _ from 'lodash';
import { ALL_TAG } from '@kubio/utils';

const SectionsPageWithContext = memo( ( props ) => {
	const { initialParams, activePage } = useModalPages();

	const defaultActiveTag = _.get(
		initialParams,
		[ 'sections', 'tag' ],
		ALL_TAG
	);

	const [ activeTag, setActiveTag ] = useState( defaultActiveTag );
	return (
		<SectionsPageWrapper
			activeTag={ activeTag }
			setActiveTag={ setActiveTag }
		>
			<FilteredListWrapper>
				<SectionsPage { ...props } />
			</FilteredListWrapper>
		</SectionsPageWrapper>
	);
} );

export { SectionsPageWithContext };
