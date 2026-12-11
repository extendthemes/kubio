import { useKubioBlockContext } from '@kubio/core';
import { LinkedNotice } from '../../notices';

export const ToolbarLinkedNotice = () => {
	const { dataHelper } = useKubioBlockContext();
	return (
		<LinkedNotice
			name={ dataHelper.block.name }
			clientId={ dataHelper.clientId }
			attributes={ {
				kubio: dataHelper.sharedData,
			} }
			wrapWithNotice={ true }
		/>
	);
};
