import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { PostCategories } from './component';
import { Toolbar } from './toolbar';

function LogoEdit( props ) {
	return (
		<>
			<Toolbar />
			<Content />
			<Style />
			<PostCategories { ...props } />
		</>
	);
}

export default LogoEdit;
