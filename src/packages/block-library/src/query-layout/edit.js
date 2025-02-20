import { QueryLayout } from './component';
import { withPropsChecker } from '@kubio/core';
import { Content } from './inspector/content';
import { Style } from '../section/inspector/style';
import { compose } from '@wordpress/compose';

function BlockEdit( props ) {
	return (
		<>
			<Content />
			<Style />
			<QueryLayout { ...props } />
		</>
	);
}

export default compose( [] )( withPropsChecker( BlockEdit ) );
