import { Icon } from './component';

import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { Toolbar } from './toolbar';

function IconEdit( props ) {
	return (
		<>
			<Toolbar />
			<Content />
			<Style />
			<Icon { ...props } />
		</>
	);
}

export default IconEdit;
