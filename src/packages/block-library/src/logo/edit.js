import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { Logo } from './component';
import { Toolbar } from './toolbar';

function LogoEdit( props ) {
	return (
		<>
			<Toolbar />
			<Content />
			<Style />
			<Logo { ...props } />
		</>
	);
}

export default LogoEdit;
