import { ToggleGroup } from '@kubio/controls';
import {
	modalPagesOptionsWithoutFavorites,
	useActiveTab,
} from './use-active-tab';
import { memo } from '@wordpress/element';
import _ from 'lodash';
import { useModalPages } from '../../pages';

const TabSwitcher = memo( () => {
	const { activeTab, setActiveTab } = useActiveTab();
	const { initialParams } = useModalPages();
	const disabledPages = _.get( initialParams, 'disabledPages', [] );
	return (
		<ToggleGroup
			value={ activeTab }
			onChange={ setActiveTab }
			disabledOptions={ disabledPages }
			options={ modalPagesOptionsWithoutFavorites }
		/>
	);
} );

export { TabSwitcher };
