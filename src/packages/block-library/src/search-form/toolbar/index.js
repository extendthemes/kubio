import {
	TabPanel,
	toolbarFactory,
	ToolbarPopover,
	ToolbarRegion,
	ToolbarStylePopover,
} from '@kubio/controls';
import { layoutIcon } from '@kubio/icons';
import { __ } from '@wordpress/i18n';
import { tool } from '@wordpress/icons';
import {
	SearchFormLayoutControl,
	SearchFormSettingsControls,
} from '../inspector/content';
import ButtonStyle from '../inspector/style/button-style';
import InputStyle from '../inspector/style/input-style';

const InputStyleTab = () => <InputStyle withPanel={ false } />;
const ButtonStyleTab = () => <ButtonStyle withPanel={ false } />;

const styleTabs = [
	{
		name: 'input',
		title: __( 'Input', 'kubio' ),
		control: InputStyleTab,
	},
	{
		name: 'button',
		title: __( 'Button', 'kubio' ),
		control: ButtonStyleTab,
	},
];

// the search form toolbar: the layout, the placeholder and button settings, the input / button style like the inspector
export const Toolbar = toolbarFactory( ( { dataHelper } ) => {
	// the button style only with a button ( one tab is not shown as a tab strip )
	const hasButton = dataHelper.getProp( 'layout' ) === 'inputAndButton';

	return (
		<>
			<ToolbarRegion name="alignLayout">
				<ToolbarPopover
					label={ __( 'Layout', 'kubio' ) }
					icon={ layoutIcon }
				>
					<SearchFormLayoutControl />
				</ToolbarPopover>
			</ToolbarRegion>
			<ToolbarRegion name="content">
				<ToolbarPopover
					label={ __( 'Search settings', 'kubio' ) }
					icon={ tool }
				>
					<SearchFormSettingsControls />
				</ToolbarPopover>
			</ToolbarRegion>
			<ToolbarRegion name="styling">
				<ToolbarStylePopover>
					{ hasButton ? (
						<TabPanel
							className="kubio-streched-tabs"
							tabs={ styleTabs }
						>
							{ ( tab ) => {
								const TabControl = tab.control;
								return <TabControl />;
							} }
						</TabPanel>
					) : (
						<InputStyle withPanel={ false } />
					) }
				</ToolbarStylePopover>
			</ToolbarRegion>
		</>
	);
} );
