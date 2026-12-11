import { isKubioEditor } from '@kubio/core';
import { Footer } from './component';
import { Content } from './inspector/content';
import { Style } from './inspector/style';

function FooterEdit( props ) {
	return (
		<>
			{ isKubioEditor() && (
				<>
					<Style />
					<Content { ...props } />
				</>
			) }
			<Footer { ...props } />
		</>
	);
}

export default FooterEdit;
