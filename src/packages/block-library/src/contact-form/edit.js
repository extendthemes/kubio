import { ContactForm } from './component';
import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { compose } from '@wordpress/compose';
import { withComputedData, withPropsChecker } from '@kubio/core';

import { storeKey as contactFormStoreKey } from './use-contact-form-api';
import { BlockInspectorTopControls } from '@kubio/inspectors';
import { ControlNotice } from '@kubio/controls';
import { __ } from '@wordpress/i18n';
import { useRefreshOnFormListChange } from '../common/form-block/hooks';

function Edit_( { computed, ...props } ) {
	const { usePluginStyle } = computed;
	const { isLoading, formOptions } =
		useRefreshOnFormListChange( contactFormStoreKey );
	return (
		<>
			{ usePluginStyle && (
				<BlockInspectorTopControls>
					<div className="kubio-editing-header">
						<ControlNotice
							content={ __(
								'Contact form is using plugin style',
								'kubio'
							) }
						/>
					</div>
				</BlockInspectorTopControls>
			) }

			<Content />
			<Style />
			<ContactForm
				{ ...props }
				isLoading={ isLoading }
				formOptions={ formOptions }
			/>
		</>
	);
}

const useComputed = ( dataHelper ) => {
	const usePluginStyle = dataHelper.getAttribute(
		'useShortcodeStyle',
		false
	);
	return {
		usePluginStyle,
	};
};

const Edit = compose(
	withComputedData( useComputed ),

	withPropsChecker
)( Edit_ );
export default Edit;
