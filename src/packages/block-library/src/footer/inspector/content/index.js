import TemplatePartProperties from '../../../header/inspector/content/template-part-properties';
import { ContentInspectorControls } from '@kubio/inspectors';
import { ControlNotice, ToggleControlWithPath } from '@kubio/controls';
import { __ } from '@wordpress/i18n';
import { withComputedData, WithDataPathTypes } from '@kubio/core';

const Content_ = ( { computed } ) => {
	const { useFooterParallax } = computed;
	const beforeComponent = (
		<>
			{
				// disabled as the feature is buggy right now: http://mantis.extendstudio.net/view.php?id=39499
				// <ToggleControlWithPath
				// 	label={__('Use footer parallax', 'kubio')}
				// 	type={WithDataPathTypes.PROP}
				// 	defaultValue={false}
				// 	path="useFooterParallax"
				// />
			 }
			{ useFooterParallax && (
				<ControlNotice
					content={ __(
						'The footer parallax feature is not visible inside the editor.',
						'kubio'
					) }
				/>
			) }
		</>
	);

	return (
		<>
			<TemplatePartProperties
				type={ 'footer' }
				beforeComponent={ beforeComponent }
			/>
		</>
	);
};

const useComputed = ( dataHelper ) => {
	return {
		useFooterParallax: dataHelper.getProp( 'useFooterParallax' ),
	};
};
const ComposedContent = withComputedData( useComputed )( Content_ );

const Content = () => (
	<ContentInspectorControls>
		<ComposedContent />
	</ContentInspectorControls>
);
export { Content };
