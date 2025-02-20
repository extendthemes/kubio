import { isKubioEditor, withPropsChecker } from '@kubio/core';
import { Sidebar } from './component';
import { Content } from './inspector/content';

function SidebarEdit( props ) {
	return (
		<>
			{ isKubioEditor() && <Content { ...props } /> }
			<Sidebar { ...props } />
		</>
	);
}

export default withPropsChecker( SidebarEdit );
