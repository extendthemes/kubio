import { PagesList } from '../pages-list';
import { memo, useCallback, useEffect } from '@wordpress/element';
import { useDemoPartsList } from '../use-demo-parts-list';
import { useScrollToSelectedDemoPart } from './use-scroll-to-selected-demo-part';

const BasicContent = memo( () => {
	const { currentDemoParts, setSelectedDemoPart, selectedDemoPart } =
		useDemoPartsList();

	useScrollToSelectedDemoPart( selectedDemoPart );

	return (
		<PagesList
			list={ currentDemoParts }
			onSelect={ setSelectedDemoPart }
			value={ selectedDemoPart }
		/>
	);
} );

export { BasicContent };
