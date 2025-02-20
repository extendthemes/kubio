import ButtonEdit from '../button/edit';
import { composeWithKubioDataAndStyle } from '@kubio/core';

const ReadMoreButton = ( props ) => {
	const { StyledElements } = props;
	return (
		<StyledElements.Spacing>
			<ButtonEdit
				{ ...props }
				dynamicLink={ true }
				withAlign={ true }
				withToolbar={ false }
			/>
		</StyledElements.Spacing>
	);
};

export default composeWithKubioDataAndStyle( ReadMoreButton );
