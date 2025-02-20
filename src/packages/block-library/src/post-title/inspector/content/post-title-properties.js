import {
	HorizontalTextAlignControlWithPath,
	ToggleGroupWithPath,
	KubioPanelBody,
} from '@kubio/controls';
import { withColibriDataAutoSave, WithDataPathTypes } from '@kubio/core';
import { __ } from '@wordpress/i18n';
import { headingTypeOptions } from '../../config';
import { ElementsEnum } from '../../elements';
import { useInheritedTextAlign } from '@kubio/global-data';
const PostTitleProperties = () => {
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.CONTAINER,
	};
	const defaultTextAlign = useInheritedTextAlign();
	return (
		<>
			<KubioPanelBody title={ __( 'Post Title Properties', 'kubio' ) }>
				<ToggleGroupWithPath
					label={ __( 'Heading type', 'kubio' ) }
					path="headingType"
					options={ headingTypeOptions }
					type={ WithDataPathTypes.ATTRIBUTE }
				/>
				<HorizontalTextAlignControlWithPath
					label={ __( 'Text align', 'kubio' ) }
					path="textAlign"
					useContentAlignIcons={ false }
					{ ...commonOptions }
					defaultValue={ defaultTextAlign }
				/>
			</KubioPanelBody>
		</>
	);
};

export default PostTitleProperties;
