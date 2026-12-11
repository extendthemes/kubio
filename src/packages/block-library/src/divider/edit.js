import { Divider } from './component';

import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { Toolbar } from './toolbar';

function DividerEdit( props ) {
	return (
		<>
			<Toolbar />
			<Content />
			<Style />
			<Divider { ...props } />
		</>
	);
}

export default DividerEdit;
