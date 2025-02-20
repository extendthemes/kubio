const ImageEditorContentTemplate = ( { children, classes = '' } ) => {
	return (
		<div className={ `kubio-ai-image-editor-content ${ classes }` }>
			{ children }
		</div>
	);
};

export { ImageEditorContentTemplate };
