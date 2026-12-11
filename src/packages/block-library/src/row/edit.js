import { Style } from './inspector/style';
import { Content } from './inspector/content';
import { Row } from './component';
import { Toolbar } from './toolbar';

function BlockEdit( props ) {
	return (
		<>
			<Toolbar />
			<Content />
			<Style />
			<Row { ...props } />
		</>
	);
}

export default BlockEdit;
