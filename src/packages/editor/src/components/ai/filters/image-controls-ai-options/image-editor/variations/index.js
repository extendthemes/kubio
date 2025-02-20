import { ImageEditorContentTemplate } from '../ui/ui-content-template';
import { ImageEditorSidebarTemplate } from '../ui/ui-sidebar-template';
import { SidebarVariations } from './sidebar-variations';
import { ImageVariationsImages } from './image-variations';

const ImageVariations = () => {
	return (
		<>
			<ImageEditorSidebarTemplate>
				<SidebarVariations />
			</ImageEditorSidebarTemplate>
			<ImageEditorContentTemplate>
				<ImageVariationsImages />
			</ImageEditorContentTemplate>
		</>
	);
};

export { ImageVariations };
