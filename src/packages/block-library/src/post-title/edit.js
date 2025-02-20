import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { PostTitle } from './component';

function LogoEdit( props ) {
	return (
		<>
			<Content />
			<Style />
			<PostTitle { ...props } />
		</>
	);
}

export default LogoEdit;
