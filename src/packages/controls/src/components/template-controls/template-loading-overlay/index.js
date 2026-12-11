import { useEffect, useRef } from '@wordpress/element';
import { KubioLoader } from '@kubio/icons';
import { Icon } from '@wordpress/components';
const TemplateLoadingOverlay = () => {
	const ref = useRef();
	useEffect( () => {
		const node = ref.current;
		document.body.appendChild( ref.current );

		return () => {
			try {
				const currentNode = ref?.current || node;
				document.body.removeChild( currentNode );
			} catch ( e ) {
				// eslint-disable-next-line no-console
				console.error( e );
			}
		};
	}, [] );
	return (
		<div>
			<div ref={ ref } className="h-template-loading-overlay">
				<Icon icon={ KubioLoader } />
			</div>
		</div>
	);
};

export { TemplateLoadingOverlay };
