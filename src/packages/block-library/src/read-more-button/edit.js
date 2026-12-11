import { Button } from '../button/component';
import { Content } from '../button/inspector/content';
import { Style } from '../button/inspector/style';
import { Toolbar } from './toolbar';
import { composeWithKubioDataAndStyle } from '@kubio/core';

const ReadMoreButton = ( props ) => {
	const { StyledElements } = props;
	return (
		<StyledElements.Spacing>
			<Toolbar />
			<Content withAlign={ true } withRecommendationsControl={ false } />
			<Style />
			<Button { ...props } />
		</StyledElements.Spacing>
	);
};

export default composeWithKubioDataAndStyle( ReadMoreButton );
