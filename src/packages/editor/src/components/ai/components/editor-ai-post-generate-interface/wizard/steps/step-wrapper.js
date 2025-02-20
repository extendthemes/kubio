import classnames from 'classnames';
import { useNodeHasScrollbar } from '../use-node-has-scrollbar';
import { useRef } from '@wordpress/element';

const StepWrapper = ( { className, children, ...props } ) => {
	const ref = useRef();

	//This adds scrollbar height class. Also adds for the first render without the need for height change
	useNodeHasScrollbar( { ref } );

	return (
		<div
			ref={ ref }
			className={ classnames(
				'kubio-editor-ai-post-generate-interface__wizard__list',
				className
			) }
			{ ...props }
		>
			{ children }
		</div>
	);
};

export { StepWrapper };
