import { __ } from '@wordpress/i18n';
import { InputControlWithPath, KubioPanelBody } from '@kubio/controls';
import { WithDataPathTypes, withComputedData } from '@kubio/core';

// the comment texts, in the settings panel and the toolbar Comment texts popover
export const PostCommentsTextControls = () => (
	<>
		<InputControlWithPath
			label={ __( 'No comments title', 'kubio' ) }
			type={ WithDataPathTypes.ATTRIBUTE }
			path="noCommentsTitle"
		/>
		<InputControlWithPath
			label={ __( 'One comment title', 'kubio' ) }
			type={ WithDataPathTypes.ATTRIBUTE }
			path="oneCommentTitle"
		/>
		<InputControlWithPath
			label={ __( 'Multiple comments title', 'kubio' ) }
			type={ WithDataPathTypes.ATTRIBUTE }
			path="multipleComments"
		/>
		<InputControlWithPath
			label={ __( 'Disable comments message', 'kubio' ) }
			type={ WithDataPathTypes.ATTRIBUTE }
			path="commentsDisabled"
		/>
	</>
);

const Component_ = () => {
	return (
		<>
			<KubioPanelBody title={ __( 'Post comments properties', 'kubio' ) }>
				<PostCommentsTextControls />
			</KubioPanelBody>
		</>
	);
};

const useComputed = () => {};

const Component = withComputedData( useComputed )( Component_ );
export default Component;
