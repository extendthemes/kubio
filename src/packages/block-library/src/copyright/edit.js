import { Copyright } from './component';

import { withPropsChecker } from '@kubio/core';
import { Content } from './inspector/content';
import { Style } from './inspector/style';

function CopyrightEdit( props ) {
	return (
		<>
			<Content />
			<Style />
			<Copyright { ...props } />
		</>
	);
}

export default withPropsChecker( CopyrightEdit );
