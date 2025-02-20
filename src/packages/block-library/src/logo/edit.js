import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { Logo } from './component';

function LogoEdit( props ) {
	return (
		<>
			<Content />
			<Style />
			<Logo { ...props } />
		</>
	);
}

export default LogoEdit;
