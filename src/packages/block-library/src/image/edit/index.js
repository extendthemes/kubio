import { useImageEditing } from '../hooks/use-image-editing';
import { Content } from '../inspector/content';
import { Style } from '../inspector/style';
import { Toolbar } from '../toolbar';
import { Image } from './component';

const ImageEdit = ( props ) => {
	const imageEditing = useImageEditing();

	return (
		<>
			<Toolbar imageEditing={ imageEditing } />
			<Content />
			<Style />
			<Image { ...props } imageEditing={ imageEditing } />
		</>
	);
};
export default ImageEdit;
