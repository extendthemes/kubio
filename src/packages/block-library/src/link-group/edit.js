import { Content } from './inspector/content';
import { LinkGroup } from './component';
import { Toolbar } from './toolbar';

function BlockEdit( props ) {
	return (
		<>
			<Content />
			<Toolbar />
			<LinkGroup { ...props } />
		</>
	);
}

export default BlockEdit;
