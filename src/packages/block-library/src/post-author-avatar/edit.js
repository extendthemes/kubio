import { PostAuthorAvatar } from './component';

import { Content } from './inspector/content';
import { Style } from './inspector/style';

function ComponentEdit( props ) {
	return (
		<>
			<Content { ...props } />
			<Style />
			<PostAuthorAvatar { ...props } />
		</>
	);
}

export default ComponentEdit;
