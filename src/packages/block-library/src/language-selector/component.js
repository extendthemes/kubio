import { compose } from '@wordpress/compose';
import {
	ServerSideRender,
	withColibriData,
	withStyledElements,
} from '@kubio/core';
import { ElementsEnum } from './elements';
import metadata from "./block.json";
//import NamesOfBlocks from '../blocks-list';

const Component = (props) => {
	const { computed, StyledElements, context: { postId } } = props;
	const { show, displayAs, showFlags, showNames } = computed;

	return (
		<StyledElements.Outer>
			{show &&
				<ServerSideRender
					block={metadata.name}
					attributes={{
						postId,
						show,
						displayAs,
						showFlags,
						showNames,
						isEditor: true
					}}
					//onChange={onChange}
				/>}
		</StyledElements.Outer>
	);
};

const stylesMapper = ({ computed } = {}) => {
	return {
		[ElementsEnum.OUTER]: {},
		[ElementsEnum.LANGUAGES]: {},
	};
};

const computed = (dataHelper, ownProps) => {
	return {
		show: dataHelper.getAttribute('show'),
		displayAs: dataHelper.getAttribute('displayAs'),
		showFlags: dataHelper.getAttribute('showFlags'),
		showNames: dataHelper.getAttribute('showNames')
	};
};

const LanguageSelectorCompose = compose(
	withColibriData(computed),
	withStyledElements(stylesMapper),
);

const LanguageSelector = LanguageSelectorCompose(Component);

export { LanguageSelector };
