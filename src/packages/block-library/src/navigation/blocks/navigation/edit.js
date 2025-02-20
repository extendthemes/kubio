import { Navigation } from './component';
import { Content } from '../../inspector/content';
import { Style } from '../../inspector/style';

function BlockEdit( props ) {
	return (
		<>
			<Content />
			<Style />
			<Navigation { ...props } />
		</>
	);
}

export default BlockEdit;
