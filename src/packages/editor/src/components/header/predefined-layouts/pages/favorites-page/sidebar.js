import { PredefinedLayoutsSidebarTop } from '../../modal-layout';

import { memo } from '@wordpress/element';
import { TabSwitcher } from './tab-switcher';

const Sidebar = memo( () => {
	return (
		<PredefinedLayoutsSidebarTop.Fill>
			<TabSwitcher />
		</PredefinedLayoutsSidebarTop.Fill>
	);
} );

export { Sidebar };
