import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { PostTitle } from './component';
import { Toolbar } from './toolbar';

function LogoEdit( props ) {
	return (
		<>
			<Toolbar />
			<Content />
			<Style />
			<PostTitle { ...props } />
		</>
	);
}

export default LogoEdit;
