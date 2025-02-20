import PostAuthorNameProperties from './post-author-name-propeties';
import { ContentInspectorControls } from '@kubio/inspectors';

const Content = () => {
	return (
		<ContentInspectorControls>
			<PostAuthorNameProperties />
		</ContentInspectorControls>
	);
};

export { Content };
