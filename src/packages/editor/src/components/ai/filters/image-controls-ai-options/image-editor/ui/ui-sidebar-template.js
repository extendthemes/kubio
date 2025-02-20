import classnames from 'classnames';

const ImageEditorSidebarTemplate = ( { classNames, children } ) => {
	return (
		<div
			className={ classnames(
				'kubio-ai-image-editor-sidebar',
				classNames
			) }
		>
			{ children }
		</div>
	);
};

export { ImageEditorSidebarTemplate };
