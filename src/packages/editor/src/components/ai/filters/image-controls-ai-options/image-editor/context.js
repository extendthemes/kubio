import { createContext, useContext } from '@wordpress/element';

const ImageEditorContext = createContext( {} );
const useImageEditorContext = () => {
	return useContext( ImageEditorContext );
};

export { ImageEditorContext, useImageEditorContext };
