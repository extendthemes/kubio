import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { PostTags } from './component';
import { Toolbar } from './toolbar';

function LogoEdit( props ) {
	return (
		<>
			<Toolbar />
			<Content />
			<Style />
			<PostTags { ...props } />
		</>
	);
}

export default LogoEdit;
