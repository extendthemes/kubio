import { Content } from './inspector/content';
import { ButtonGroup } from './component';
import { Toolbar } from '../link-group/toolbar';

function BlockEdit( props ) {
	return (
		<>
			<Content />
			<Toolbar />
			<ButtonGroup { ...props } />
		</>
	);
}

export default BlockEdit;
