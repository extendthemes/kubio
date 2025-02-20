import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { PostTags } from './component';

function LogoEdit( props ) {
	return (
		<>
			<Content />
			<Style />
			<PostTags { ...props } />
		</>
	);
}

export default LogoEdit;
