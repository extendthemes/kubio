import { Link } from './component';
import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { Toolbar } from './toolbar';

function BlockEdit( props ) {
	return (
		<>
			<Toolbar />
			<Content />
			<Style />
			<Link { ...props } />
		</>
	);
}

export default BlockEdit;
