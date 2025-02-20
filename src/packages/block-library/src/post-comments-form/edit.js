import { Style } from './inspector/style';
import { PostCommentsForm } from './component';
import { Content } from './inspector/content';

function LogoEdit( props ) {
	return (
		<>
			<Content />
			<Style />
			<PostCommentsForm { ...props } />
		</>
	);
}

export default LogoEdit;
