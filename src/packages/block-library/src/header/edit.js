import { Header } from './component';
import { withPropsChecker, isKubioEditor } from '@kubio/core';
import { Style } from './inspector/style';
import { Content } from './inspector/content';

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

export default withPropsChecker( HeaderEdit );
