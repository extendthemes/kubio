import { withPropsChecker } from '@kubio/core';
import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { DownArrow } from './component';

function BlockEdit( props ) {
	return (
		<>
			<Content />
			<Style />
			<DownArrow { ...props } />
		</>
	);
}

export default withPropsChecker( BlockEdit );
