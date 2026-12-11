import { Component } from './component';

import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { Toolbar } from './toolbar';

function ComponentEdit( props ) {
	return (
		<>
			<Toolbar />
			<Content />
			<Style />
			<Component { ...props } />
		</>
	);
}

export default ComponentEdit;
