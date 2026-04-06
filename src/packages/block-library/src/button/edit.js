import { withPropsChecker } from '@kubio/core';

import { Content } from './inspector/content';
import { Button } from './component';
import { Style } from './inspector/style';

const getButtonWithRecommendations = ( withRecommendationsControl = false ) => {
	return function BlockEdit( props ) {
		const {
			buttonPropsBefore = null,
			buttonPropsAfter = null,
			withAlign = true,
		} = props;
		return (
			<>
				<Content
					buttonPropsBefore={ buttonPropsBefore }
					buttonPropsAfter={ buttonPropsAfter }
					withAlign={ withAlign }
					withRecommendationsControl={ withRecommendationsControl }
				/>
				<Style />
				<Button { ...props } />
			</>
		);
	};
};

const BlockEdit = getButtonWithRecommendations();
const BlockEditWithRecommendations = withPropsChecker(
	getButtonWithRecommendations( true )
);

export { BlockEditWithRecommendations };
export default withPropsChecker( BlockEdit );
