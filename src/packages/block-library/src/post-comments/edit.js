import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { Toolbar } from './toolbar';
import { PostComments } from './component';

function PostCommentsEdit( props ) {
	return (
		<>
			<Toolbar />
			<Content />
			<Style />
			<PostComments { ...props } />
		</>
	);
}

export default PostCommentsEdit;
