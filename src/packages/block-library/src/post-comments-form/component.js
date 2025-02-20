import { compose } from '@wordpress/compose';
import { ServerSideRender, withStyledElements } from '@kubio/core';
import metadata from './block.json';

const Component = ( { StyledElements, context } ) => {
	const { postId } = context;

	return (
		<StyledElements.Container>
			<ServerSideRender
				block={ metadata.name }
				urlQueryArgs={ { post_id: postId } }
			/>
		</StyledElements.Container>
	);
};

const PostCommentsFormCompose = compose( withStyledElements() );
const PostCommentsForm = PostCommentsFormCompose( Component );

export { PostCommentsForm };
