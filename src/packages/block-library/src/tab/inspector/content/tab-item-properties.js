import { IconPickerWithPath, InputControl } from '@kubio/controls';
import {
	useOwnerDocumentContext,
	withComputedData,
	WithDataPathTypes,
} from '@kubio/core';
import { generateSlug } from '@kubio/utils';
import { __ } from '@wordpress/i18n';

const TabItemProperties_ = ( { computed, useIcons } ) => {
	const { slug, title } = computed;

	return (
		<>
			<InputControl label={ __( 'Title', 'kubio' ) } { ...title } />
			<InputControl label={ __( 'Slug', 'kubio' ) } { ...slug } />
			{ useIcons && (
				<IconPickerWithPath
					path="icon"
					type={ WithDataPathTypes.ATTRIBUTE }
				/>
			) }
		</>
	);
};
const useComputed = ( dataHelper ) => {
	const { ownerDocument } = useOwnerDocumentContext();

	const onChangeSlug = ( newSlug ) => {
		if ( ! newSlug && '' === newSlug ) {
			newSlug = 'tab-title';
		}
		newSlug = generateSlug( newSlug, ownerDocument );

		dataHelper.setAttribute( 'slug', newSlug );
	};

	const title = {
		value: dataHelper.getAttribute( 'title' ),
		onChange: ( newTitle ) => {
			dataHelper.setAttribute( 'title', newTitle );
			onChangeSlug( newTitle );
		},
	};
	const slug = {
		value: dataHelper.getAttribute( 'slug' ),
		onChange: onChangeSlug,
	};

	return {
		slug,
		title,
	};
};

const TabItemProperties = withComputedData( useComputed )( TabItemProperties_ );

export { TabItemProperties };
