import {
	TabPanel,
	ToolbarAlignControlWithPath,
	toolbarFactory,
	ToolbarRegion,
	ToolbarStylePopover,
} from '@kubio/controls';
import { WithDataPathTypes } from '@kubio/core';
import { __ } from '@wordpress/i18n';
import { ElementsEnum } from '../elements';
import {
	CommentsButtonStyleControls,
	CommentsFieldsStyleControls,
	CommentsFormStyleControls,
} from '../inspector/style/post-comments-form-style';

const FormTab = () => (
	<CommentsFormStyleControls withPanel={ false } colorsOnly />
);
const FieldsTab = () => (
	<CommentsFieldsStyleControls withPanel={ false } colorsOnly />
);
const ButtonTab = () => (
	<CommentsButtonStyleControls withPanel={ false } colorsOnly />
);

const styleTabs = [
	{ name: 'form', title: __( 'Form', 'kubio' ), control: FormTab },
	{ name: 'fields', title: __( 'Fields', 'kubio' ), control: FieldsTab },
	{ name: 'button', title: __( 'Button', 'kubio' ), control: ButtonTab },
];

// the comment form toolbar: the submit button align and the colors of the form, like the contact form toolbar
export const Toolbar = toolbarFactory( () => {
	const { DIRECTIONS, TYPES } = ToolbarAlignControlWithPath;

	return (
		<>
			<ToolbarRegion name="alignLayout">
				<ToolbarAlignControlWithPath
					path="textAlign"
					type={ WithDataPathTypes.STYLE }
					style={ ElementsEnum.COMMENT_FORM_BUTTON_WRAPPER }
					alignType={ TYPES.CONTAINER }
					alignDirection={ DIRECTIONS.HORIZONTAL }
				/>
			</ToolbarRegion>
			<ToolbarRegion name="styling">
				<ToolbarStylePopover size="large">
					<TabPanel
						className="kubio-streched-tabs"
						tabs={ styleTabs }
					>
						{ ( tab ) => {
							const TabControl = tab.control;
							return <TabControl />;
						} }
					</TabPanel>
				</ToolbarStylePopover>
			</ToolbarRegion>
		</>
	);
} );
