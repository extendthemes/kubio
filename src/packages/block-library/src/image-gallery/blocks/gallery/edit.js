import { Content } from '../../inspector/content';
import { Style } from '../../inspector/style';
import { Toolbar } from '../../toolbar';
import { ImageGallery } from './component';

const ImageEdit = ( props ) => {
	return (
		<>
			<Content />
			<Style />
			<ImageGallery { ...props } />
			<Toolbar { ...props } />
		</>
	);
};
export default ImageEdit;
