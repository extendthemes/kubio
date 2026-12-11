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
		// only when it is out of view, and just enough to show it: the default ( block start ) scrolled the Typography
		// Presets screen to the active preset even when it was already visible, under the sticky screen header
		targetElement.scrollIntoView( {
			behavior: 'instant',
			block: 'nearest',
		} );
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
