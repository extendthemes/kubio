import { isKubioEditor } from '@kubio/core';
import { Header } from './component';
import { Content } from './inspector/content';
import { Style } from './inspector/style';

function HeaderEdit( props ) {
	return (
		<>
			{ isKubioEditor() && (
				<>
					<Style />
					<Content { ...props } />
				</>
			) }
			<Header { ...props } />
		</>
	);
}

export default HeaderEdit;
