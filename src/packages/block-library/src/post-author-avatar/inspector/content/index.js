import PostAuthorAvatarProperties from './post-author-avatar-propeties';
import { ContentInspectorControls } from '@kubio/inspectors';

const Content = ( props ) => {
	return (
		<ContentInspectorControls>
			<PostAuthorAvatarProperties { ...props } />
		</ContentInspectorControls>
	);
};

export { Content };
