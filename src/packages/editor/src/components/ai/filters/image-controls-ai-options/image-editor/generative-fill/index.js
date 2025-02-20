import { ImageEditorContentTemplate } from '../ui/ui-content-template';
import { ImageEditorSidebarTemplate } from '../ui/ui-sidebar-template';
import { GenerativeContentUI } from './generative-content-ui';
import {
	GenerativeImageContext,
	useGenerativeImageContextData,
} from './generative-image-context';
import { SidebarGenerative } from './sidebar-generative';

const GenerativeFill = () => {
	const context = useGenerativeImageContextData();

	return (
		<GenerativeImageContext.Provider value={ context }>
			<ImageEditorSidebarTemplate>
				<SidebarGenerative />
			</ImageEditorSidebarTemplate>
			<ImageEditorContentTemplate>
				<GenerativeContentUI />
			</ImageEditorContentTemplate>
		</GenerativeImageContext.Provider>
	);
};

export { GenerativeFill };
