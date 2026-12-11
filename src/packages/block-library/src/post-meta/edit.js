import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { PostMetaData } from './component';
import { Toolbar } from './toolbar';

function PostMetaEdit( props ) {
	return (
		<>
			<Toolbar />
			<Content />
			<Style />
			<PostMetaData { ...props } />
		</>
	);
}

export default PostMetaEdit;
