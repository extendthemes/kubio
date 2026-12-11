import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { PostFeaturedImage } from './component';
import { ImageToolbar } from './toolbar';

function Edit( props ) {
	return (
		<>
			<ImageToolbar />
			<Content />
			<Style />
			<PostFeaturedImage { ...props } />
		</>
	);
}

export default Edit;
