import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { WidgetsArea } from './component';

function Edit( props ) {
	return (
		<>
			<Content />
			<Style />
			<WidgetsArea { ...props } />
		</>
	);
}

export default Edit;
