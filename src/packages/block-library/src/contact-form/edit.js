import { withComputedData } from '@kubio/core';
import { compose } from '@wordpress/compose';
import { ContactForm } from './component';
import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { Toolbar } from './toolbar';

import { ControlNotice } from '@kubio/controls';
import { BlockInspectorTopControls } from '@kubio/inspectors';
import { __ } from '@wordpress/i18n';
import { useRefreshOnFormListChange } from '../common/form-block/hooks';
import { storeKey as contactFormStoreKey } from './use-contact-form-api';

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
			<Toolbar />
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

const Edit = compose( withComputedData( useComputed ) )( Edit_ );
export default Edit;
