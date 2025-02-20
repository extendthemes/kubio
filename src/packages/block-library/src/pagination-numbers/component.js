import { ServerSideRender, withStyledElements } from '@kubio/core';
import { compose } from '@wordpress/compose';
import { useEffect, useRef } from '@wordpress/element';

const Component = ( { StyledElements } ) => {
	const container = useRef();

	const onClick = ( event ) => {
		if ( event.target.tagName.toLowerCase() === 'a' ) {
			event.preventDefault();
			event.stopPropagation();
		}
	};

	useEffect( () => {
		container.current?.addEventListener( 'click', onClick );
		return () =>
			container.current?.removeEventListener?.( 'click', onClick );
	}, [ container.current ] );

	return (
		<StyledElements.Outer ref={ container }>
			<ServerSideRender block={ 'kubio/pagination-numbers' } />
		</StyledElements.Outer>
	);
};

const PaginationNumbersComponent = compose( withStyledElements() )( Component );

export { PaginationNumbersComponent };
