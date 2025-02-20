import { Map } from './component';
import { Content } from './inspector/content';
import { withPropsChecker } from '@kubio/core';

const BlockEdit = ( props ) => {
	return (
		<>
			<Content />
			<Map { ...props } />
		</>
	);
};
export default withPropsChecker( BlockEdit );
