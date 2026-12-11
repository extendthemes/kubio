import { Content } from './inspector/content';
import { Spacer } from './component';
import { Toolbar } from './toolbar';

function LogoEdit( props ) {
	return (
		<>
			<Toolbar />
			<Content />
			<Spacer { ...props } />
		</>
	);
}

export default LogoEdit;
