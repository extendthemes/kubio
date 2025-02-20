import { Hero } from './component';
import { withPropsChecker } from '@kubio/core';
import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { compose } from '@wordpress/compose';

function BlockEdit( props ) {
	return (
		<>
			<Content />
			<Style />
			<Hero { ...props } />
		</>
	);
}

export default compose( [] )( withPropsChecker( BlockEdit ) );
