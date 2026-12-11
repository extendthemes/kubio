import { DownArrow } from './component';
import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { Toolbar } from './toolbar';

function BlockEdit( props ) {
	return (
		<>
			<Toolbar />
			<Content />
			<Style />
			<DownArrow { ...props } />
		</>
	);
}

export default BlockEdit;
