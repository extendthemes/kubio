import { TabItem as Component } from './component';
import { Content } from '../../inspector/content';
import { Style } from '../../inspector/style';
import { useTabContext } from '../../context';
import { DataHelperContextFromClientId } from '@kubio/inspectors';

const TabItem = ( props ) => {
	const context = useTabContext();
	const { tabClientId } = context;
	const tabProps = {
		clientId: tabClientId,
	};
	return (
		<>
			<DataHelperContextFromClientId clientId={ tabClientId }>
				<Content { ...tabProps } />
				<Style { ...tabProps } />
			</DataHelperContextFromClientId>
			<Component { ...props } />
		</>
	);
};

export default TabItem;
