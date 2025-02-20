import { TopBar } from './component';
import { Content } from './inspector/content';
import { Style } from '../../../section/inspector/style';

function BlockEdit( props ) {
	return (
		<>
			<Content />
			<Style />
			<TopBar { ...props } />
		</>
	);
}

export default BlockEdit;
