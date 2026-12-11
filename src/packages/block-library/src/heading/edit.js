import { Heading } from './component';

import { EffectsToolbarPanelStateProvider } from './contexts';
import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { HeadingToolbar } from './toolbar';

function HeadingEdit( props ) {
	return (
		<EffectsToolbarPanelStateProvider>
			<HeadingToolbar />
			<Content />
			<Style />
			<Heading { ...props } />
		</EffectsToolbarPanelStateProvider>
	);
}

export default HeadingEdit;
