import { Items } from './component';
import { withPropsChecker } from '@kubio/core';

function TabItemsEdit( props ) {
	return (
		<>
			<Items { ...props } />
		</>
	);
}

export default withPropsChecker( TabItemsEdit );
