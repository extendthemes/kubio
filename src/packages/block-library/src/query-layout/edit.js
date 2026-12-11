import { Style } from '../section/inspector/style';
import { QueryLayout } from './component';
import { Content } from './inspector/content';
import { Toolbar } from './toolbar';

function BlockEdit( props ) {
	return (
		<>
			<Toolbar />
			<Content />
			<Style />
			<QueryLayout { ...props } />
		</>
	);
}

export default BlockEdit;
