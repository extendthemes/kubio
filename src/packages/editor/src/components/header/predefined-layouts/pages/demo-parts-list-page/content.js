import { ModalLayout } from '../../modal-layout';
// import { PagesList } from './pages-list';
import { PagesList } from './pages-list-virtualized';
import { useDemoSitesData, useFilteredList } from '../../contexts';
import { useCallback, useMemo, useState } from '@wordpress/element';
import { FreeProSeparator, FreeProToggle, freeProValues } from '../../common';
import { __ } from '@wordpress/i18n';

const Content = () => {
	const { onSelectDemo } = useDemoSitesData();
	const { list } = useFilteredList();

	const onClickOnDemo = useCallback(
		( item ) => {
			onSelectDemo( item?.demoSiteSlug, item );
		},
		[ onSelectDemo ]
	);

	return (
		<ModalLayout.Page.Content>
			<PagesList list={ list } onSelect={ onClickOnDemo } />
		</ModalLayout.Page.Content>
	);
};

export { Content };
