import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { PostFeaturedImage } from './component';

function Edit( props ) {
	return (
		<>
			<Content />
			<Style />
			<PostFeaturedImage { ...props } />
		</>
	);
}

export default Edit;
