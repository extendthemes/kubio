import { PostAuthorAvatar } from './component';

import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { Toolbar } from './toolbar';

function ComponentEdit( props ) {
	return (
		<>
			<Toolbar />
			<Content { ...props } />
			<Style />
			<PostAuthorAvatar { ...props } />
		</>
	);
}

export default ComponentEdit;
