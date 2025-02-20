import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { PostMetaData } from './component';

function PostMetaEdit( props ) {
	return (
		<>
			<Content />
			<Style />
			<PostMetaData { ...props } />
		</>
	);
}

export default PostMetaEdit;
