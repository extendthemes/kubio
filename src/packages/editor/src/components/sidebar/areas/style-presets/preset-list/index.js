import { PresetListItem } from './preset-list-item';
import { useCallback, useEffect, useRef } from '@wordpress/element';

const PresetList = ( { children, scrollIntoView = true, ...props } ) => {
	const ref = useRef();

	const onOpen = useCallback( () => {
		if ( ! scrollIntoView ) {
			return;
		}
		const targetElement = ref.current.querySelector(
			'.kubio-style-preset-list__item--active'
		);
		if ( ! targetElement ) {
			return;
		}
		targetElement.scrollIntoView( { behavior: 'instant' } );
	}, [] );

	useEffect( () => {
		onOpen();
	}, [] );

	return (
		<div ref={ ref } className="kubio-style-preset-list__container">
			<div className="kubio-style-preset-list" { ...props }>
				{ children }
			</div>
		</div>
	);
};

PresetList.Item = PresetListItem;

export { PresetList };
