import { Fragment, memo, useMemo } from '@wordpress/element';
import { Sidebar } from './sidebar';
import _ from 'lodash';
import { modalPageComponentByValue } from '../page-renderer/config';
import { useActiveTab } from './use-active-tab';

const FavoritesPage = memo( ( props ) => {
	const { activeTab } = useActiveTab();
	const PageComponent = useMemo( () => {
		return _.get( modalPageComponentByValue, activeTab, Fragment );
	}, [ activeTab ] );

	return (
		<div className="kubio-predefined-layouts__favorite-page">
			<PageComponent { ...props } />
			<Sidebar />
		</div>
	);
} );

export { FavoritesPage };
