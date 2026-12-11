import {
	TabPanel,
	toolbarFactory,
	ToolbarPopover,
	ToolbarRegion,
	ToolbarStylePopover,
} from '@kubio/controls';
import { __ } from '@wordpress/i18n';
import { tool } from '@wordpress/icons';
import ContactFormProperties from '../inspector/content/contact-form-properties';
import Fields from '../inspector/style/fields';
import FormContainer from '../inspector/style/form-container';
import Labels from '../inspector/style/labels';
import Notices from '../inspector/style/notices';
import SubmitButton from '../inspector/style/submit-button';

// the colors, the typography and the alignment of the style panels ( the spacing, borders and shadows stay in the sidebar )
const styleTabs = [
	{ name: 'form', title: __( 'Form', 'kubio' ), control: FormContainer },
	{ name: 'labels', title: __( 'Labels', 'kubio' ), control: Labels },
	{ name: 'fields', title: __( 'Fields', 'kubio' ), control: Fields },
	{ name: 'button', title: __( 'Button', 'kubio' ), control: SubmitButton },
	{
		name: 'notices',
		title: __( 'Notices', 'kubio' ),
		control: Notices,
	},
];

const Toolbar = toolbarFactory( ( { dataHelper } ) => {
	const usePluginStyle = dataHelper.getAttribute(
		'useShortcodeStyle',
		false
	);

	return (
		<>
			<ToolbarRegion name="content">
				<ToolbarPopover
					icon={ tool }
					label={ __( 'Form settings', 'kubio' ) }
				>
					<ContactFormProperties withPanel={ false } />
				</ToolbarPopover>
			</ToolbarRegion>
			<ToolbarRegion name="styling">
				{ ! usePluginStyle && (
					<ToolbarStylePopover size="large">
						<TabPanel
							className={ 'kubio-streched-tabs' }
							tabs={ styleTabs }
						>
							{ ( tab ) => {
								const TabControl = tab.control;
								return (
									<TabControl
										withPanel={ false }
										colorsAndAlign={ true }
									/>
								);
							} }
						</TabPanel>
					</ToolbarStylePopover>
				) }
			</ToolbarRegion>
		</>
	);
} );

export { Toolbar };
