import { EMPTY_OBJECT } from '@kubio/constants';
import { Section } from './component';
import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { PlaceholderToolbar, SectionPlaceholder } from './section-placeholder';
import { Toolbar } from './toolbar';

function BlockEdit( props ) {
	const { attributes } = props;
	const { isPlaceholder = false } = attributes.attrs || EMPTY_OBJECT;

	if ( isPlaceholder ) {
		return (
			<>
				<PlaceholderToolbar />
				<SectionPlaceholder { ...props } />
			</>
		);
	}

	return (
		<>
			<Toolbar />
			<Content />
			<Style />
			<Section { ...props } />
		</>
	);
}

export default BlockEdit;
