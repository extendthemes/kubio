import {
	TabPanel,
	toolbarFactory,
	ToolbarPopover,
	ToolbarRegion,
	ToolbarTypographyControl,
	ToolbarTextAlignControl,
} from '@kubio/controls';
import { useInheritedTextAlign } from '@kubio/global-data';
import { __ } from '@wordpress/i18n';
import { tool } from '@wordpress/icons';
import { alignmentControls } from '../../heading/toolbar';
import { getTagName } from '../../heading/config';
import HeadingLevelDropdown from '../../heading/toolbar/heading-level-dropdown';
import { blogFields, pagesFields } from '../config';
import { ElementsEnum } from '../elements';
import { PageTitleFormatControls } from '../inspector/content/page-title-properties';

const PagesFormatsTab = () => (
	<PageTitleFormatControls fields={ pagesFields } />
);
const BlogFormatsTab = () => <PageTitleFormatControls fields={ blogFields } />;

const formatTabs = [
	{
		name: 'pages',
		title: __( 'Pages', 'kubio' ),
		control: PagesFormatsTab,
	},
	{
		name: 'blog',
		title: __( 'Blog', 'kubio' ),
		control: BlogFormatsTab,
	},
];

// the page title is dynamic text ( no rich text formats ): the level, the align and the typography of the inspector
export const Toolbar = toolbarFactory( ( { dataHelper } ) => {
	const level = dataHelper.usePropPath( 'level', { media: 'desktop' } );
	const defaultTextAlign = useInheritedTextAlign( dataHelper );
	const textAlign = dataHelper.useStylePath(
		'textAlign',
		{},
		defaultTextAlign
	);

	return (
		<>
			<ToolbarRegion name="type">
				<HeadingLevelDropdown
					selectedLevel={ level.value }
					onChange={ level.onChange }
				/>
			</ToolbarRegion>
			<ToolbarRegion name="alignLayout">
				<ToolbarTextAlignControl
					value={ textAlign.value }
					onChange={ textAlign.onChange }
					alignmentControls={ alignmentControls }
				/>
			</ToolbarRegion>
			<ToolbarRegion name="content">
				<ToolbarPopover
					label={ __( 'Title formats', 'kubio' ) }
					icon={ tool }
					size="large"
				>
					<TabPanel
						className="kubio-streched-tabs"
						tabs={ formatTabs }
					>
						{ ( tab ) => {
							const TabControl = tab.control;
							return <TabControl />;
						} }
					</TabPanel>
				</ToolbarPopover>
			</ToolbarRegion>
			<ToolbarRegion name="text">
				<ToolbarTypographyControl
					nodeType={ getTagName( dataHelper ) }
					dataHelper={ dataHelper }
					style={ ElementsEnum.CONTAINER }
				/>
			</ToolbarRegion>
		</>
	);
} );
