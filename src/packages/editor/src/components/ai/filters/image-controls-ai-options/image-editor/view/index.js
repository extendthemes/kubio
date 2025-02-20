import { SidebarGenerate } from '../generate/sidebar-generate';
import { ImageEditorContentTemplate } from '../ui/ui-content-template';
import { ImageEditorSidebarTemplate } from '../ui/ui-sidebar-template';
import { ViewSingleImage } from './view-single-image';

const ImageView = () => {
	return (
		<>
			<ImageEditorSidebarTemplate>
				<SidebarGenerate />
			</ImageEditorSidebarTemplate>
			<ImageEditorContentTemplate>
				<ViewSingleImage />
			</ImageEditorContentTemplate>
		</>
	);
};

export { ImageView };
