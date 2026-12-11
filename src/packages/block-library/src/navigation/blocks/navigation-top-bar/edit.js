import { TopBar } from './component';
import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { Toolbar } from './toolbar';

function BlockEdit( props ) {
	return (
		<>
			<Toolbar />
			<Content />
			<Style />
			<TopBar { ...props } />
		</>
	);
}

export default BlockEdit;
