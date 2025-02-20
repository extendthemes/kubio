import { SingleImage } from './single-image';
import { ImageEditorContentTemplate } from '../ui/ui-content-template';
import { ImageEditorSidebarTemplate } from '../ui/ui-sidebar-template';
import { SidebarEdit } from './sidebar-edit';

const ImageEdit = () => {
	return (
		<>
			<ImageEditorSidebarTemplate>
				<SidebarEdit />
			</ImageEditorSidebarTemplate>
			<ImageEditorContentTemplate>
				<SingleImage />
			</ImageEditorContentTemplate>
		</>
	);
};

export { ImageEdit };
