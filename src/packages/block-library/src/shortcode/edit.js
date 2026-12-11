import { Shortcode } from './component';

import { Content } from './inspector/content';

function IconEdit( props ) {
	return (
		<>
			<Content />
			<Shortcode { ...props } />
		</>
	);
}

export default IconEdit;
