import { Video } from './component';
import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { Toolbar } from './toolbar';

function VideoEdit( props ) {
	return (
		<>
			<Toolbar />
			<Content />
			<Style />
			<Video { ...props } />
		</>
	);
}

export default VideoEdit;
