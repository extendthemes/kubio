import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { PostCategories } from './component';

function LogoEdit( props ) {
	return (
		<>
			<Content />
			<Style />
			<PostCategories { ...props } />
		</>
	);
}

export default LogoEdit;
