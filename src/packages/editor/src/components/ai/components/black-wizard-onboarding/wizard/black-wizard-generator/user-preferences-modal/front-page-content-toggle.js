import { CheckboxControl, BaseControl } from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';

const FrontPageContentToggle = ( {
	siteContext,
	generateFrontPage,
	setGenerateFrontPage,
} ) => {
	const industry = siteContext?.industry;
	return (
		<>
			<BaseControl className="kubio-black-wizard-onboarding__user-preferences-modal__generate-toggle">
				<CheckboxControl
					checked={ generateFrontPage }
					label={ __( 'Home page with tailored content', 'kubio' ) }
					onChange={ () =>
						setGenerateFrontPage( ! generateFrontPage )
					}
				/>

				<p
					className="kubio-black-wizard-onboarding__user-preferences-modal__checkbox-description"
					dangerouslySetInnerHTML={ {
						__html: sprintf(
							// translators: %s: the industry name
							__(
								'Our AI will create a first draft of home page content specific for the <strong>%s</strong> industry',
								'kubio'
							),
							`<strong>${ industry }</strong>`
						),
					} }
				></p>
			</BaseControl>
			<hr />
		</>
	);
};

export { FrontPageContentToggle };
