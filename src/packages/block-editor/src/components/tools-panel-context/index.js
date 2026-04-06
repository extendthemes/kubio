import { privateApis } from '@wordpress/components';
import { unlock } from '../../lock-unlock';
import { Fragment, useMemo } from '@wordpress/element';
import { useUIVersion } from '@kubio/core-hooks';
import {
	TOOLSPANEL_DROPDOWNMENU_PROPS,
	TOOLSPANEL_DROPDOWNMENU_PROPS_V1,
} from '../global-styles/utils';

const { ComponentsContext: ComponentsContext_ } = unlock( privateApis );
const ComponentsContextProvider = ComponentsContext_
	? ComponentsContext_.Provider
	: Fragment;

const ToolsPanelContext = ( { children } ) => {
	const { uiVersion } = useUIVersion();
	const context = useMemo( () => {
		return {
			ToolsPanel: {
				_overrides: {
					dropdownMenuProps:
						uiVersion === 1
							? TOOLSPANEL_DROPDOWNMENU_PROPS_V1
							: TOOLSPANEL_DROPDOWNMENU_PROPS,
				},
			},
		};
	}, [ uiVersion ] );
	return (
		<ComponentsContextProvider value={ context }>
			{ children }
		</ComponentsContextProvider>
	);
};

export { ToolsPanelContext };
