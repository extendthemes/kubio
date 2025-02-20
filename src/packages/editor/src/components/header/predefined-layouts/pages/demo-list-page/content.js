import { ModalLayout } from '../../modal-layout';
import { DemoList } from './demo-list';
import { useDemoSitesData, useFilteredList } from '../../contexts';
import { useCallback } from '@wordpress/element';

const Content = () => {
	const { onSelectDemo } = useDemoSitesData();
	const { list: demoList } = useFilteredList();
	const onClickOnDemo = useCallback(
		( item ) => {
			onSelectDemo( item?.slug );
		},
		[ onSelectDemo ]
	);

	return (
		<ModalLayout.Page.Content>
			<DemoList list={ demoList } onSelect={ onClickOnDemo } />
		</ModalLayout.Page.Content>
	);
};

export { Content };
