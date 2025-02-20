import { Section } from './component';
import { withPropsChecker } from '@kubio/core';
import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { compose } from '@wordpress/compose';

function BlockEdit( props ) {
	return (
		<>
			<Content />
			<Style />
			<Section { ...props } />
		</>
	);
}

// export default withPropsChecker( BlockEdit );

export default compose( [] )( withPropsChecker( BlockEdit ) );
