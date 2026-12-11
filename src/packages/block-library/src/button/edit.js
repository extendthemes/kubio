import { Button } from './component';
import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { Toolbar } from './toolbar';

const getButtonWithRecommendations = ( withRecommendationsControl = false ) => {
	return function BlockEdit( props ) {
		const {
			buttonPropsBefore = null,
			buttonPropsAfter = null,
			withAlign = true,
		} = props;
		return (
			<>
				<Toolbar />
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
const BlockEditWithRecommendations = getButtonWithRecommendations( true );

export { BlockEditWithRecommendations };
export default BlockEdit;
