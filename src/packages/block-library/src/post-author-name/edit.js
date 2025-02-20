import { Component } from './component';

import { Content } from './inspector/content';
import { Style } from './inspector/style';

function ComponentEdit( props ) {
	return (
		<>
			<Content />
			<Style />
			<Component { ...props } />
		</>
	);
}

export default ComponentEdit;
