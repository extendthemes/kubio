import { Style } from './inspector/style';
import { PostCommentsForm } from './component';
import { Content } from './inspector/content';
import { Toolbar } from './toolbar';

function LogoEdit( props ) {
	return (
		<>
			<Toolbar />
			<Content />
			<Style />
			<PostCommentsForm { ...props } />
		</>
	);
}

export default LogoEdit;
