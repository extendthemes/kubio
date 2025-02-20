import { useImageEditorContext } from '../context';

const SidebarSingleImage = () => {
	const { currentSelectedImage } = useImageEditorContext();
	return (
		<div className="kubio-ai-image-editor-sidebar-img-holder">
			<img src={ currentSelectedImage.filename } alt="" />
		</div>
	);
};

export { SidebarSingleImage };
