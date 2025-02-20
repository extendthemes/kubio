import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { PostComments } from './component';

function PostCommentsEdit( props ) {
	return (
		<>
			<Content />
			<Style />
			<PostComments { ...props } />
		</>
	);
}

export default PostCommentsEdit;
