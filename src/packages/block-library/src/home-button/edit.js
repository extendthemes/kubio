import ButtonEdit from '../button/edit';
import { composeWithKubioDataAndStyle } from '@kubio/core';

const HomeButton = ( props ) => {
	const { StyledElements } = props;
	return (
		<StyledElements.Spacing>
			<ButtonEdit { ...props } withToolbar={ false } withAlign={ true } />
		</StyledElements.Spacing>
	);
};

export default composeWithKubioDataAndStyle( HomeButton );
