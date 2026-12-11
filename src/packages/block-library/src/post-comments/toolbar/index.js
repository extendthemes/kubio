import {
	TabPanel,
	toolbarFactory,
	ToolbarPopover,
	ToolbarRegion,
	ToolbarStylePopover,
} from '@kubio/controls';
import { __ } from '@wordpress/i18n';
import { tool } from '@wordpress/icons';
import { PostCommentsTextControls } from '../inspector/content/post-comments-properties';
import {
	ClosedCommentsStyleControls,
	CommentAuthorStyleControls,
	CommentBackgroundStyleControls,
	CommentContentStyleControls,
	CommentMetadataStyleControls,
	CommentsNumberStyleControls,
} from '../inspector/style/post-comments-style';

const CommentsTab = () => (
	<>
		<CommentsNumberStyleControls withPanel={ false } />
		<CommentBackgroundStyleControls withPanel={ false } />
	</>
);
const AuthorTab = () => <CommentAuthorStyleControls withPanel={ false } />;
// the avatar is in the Author tab
const MetadataTab = () => (
	<CommentMetadataStyleControls withPanel={ false } withAvatar={ false } />
);
const ContentTab = () => <CommentContentStyleControls withPanel={ false } />;
const ClosedTab = () => <ClosedCommentsStyleControls withPanel={ false } />;

const styleTabs = [
	{
		name: 'comments',
		title: __( 'Comments', 'kubio' ),
		control: CommentsTab,
	},
	{ name: 'author', title: __( 'Author', 'kubio' ), control: AuthorTab },
	{ name: 'metadata', title: __( 'Meta', 'kubio' ), control: MetadataTab },
	{ name: 'content', title: __( 'Content', 'kubio' ), control: ContentTab },
	{ name: 'closed', title: __( 'Closed', 'kubio' ), control: ClosedTab },
];

// the post comments toolbar: the comment texts and the style parts of the inspector, one tab each
export const Toolbar = toolbarFactory( () => (
	<>
		<ToolbarRegion name="content">
			<ToolbarPopover
				label={ __( 'Comment texts', 'kubio' ) }
				icon={ tool }
			>
				<PostCommentsTextControls />
			</ToolbarPopover>
		</ToolbarRegion>
		<ToolbarRegion name="styling">
			{ /* five tabs: wider than the large size */ }
			<ToolbarStylePopover width={ 440 }>
				<TabPanel className="kubio-streched-tabs" tabs={ styleTabs }>
					{ ( tab ) => {
						const TabControl = tab.control;
						return <TabControl />;
					} }
				</TabPanel>
			</ToolbarStylePopover>
		</ToolbarRegion>
	</>
) );
