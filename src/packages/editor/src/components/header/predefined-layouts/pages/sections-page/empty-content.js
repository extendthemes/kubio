import { memo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { EmptyIllustration } from '../../modal-layout/empty-content';
import { KubioSectionsTags } from '@kubio/utils';
import { useSectionPageContext } from './sections-page-wrapper';

const EmptyContent = memo( () => {
	const { activeTag, setActiveTag } = useSectionPageContext();
	return (
		<div className="kubio-predefined-layouts__modal-layout__list--empty-content">
			<KubioSectionsTags
				activeTag={ activeTag }
				setActiveTag={ setActiveTag }
			/>
			<EmptyIllustration />
			{ __( 'No Section Found', 'kubio' ) }
		</div>
	);
} );

export { EmptyContent };
