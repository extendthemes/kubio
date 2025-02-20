import { __ } from '@wordpress/i18n';

const ExtraHelpBox = () => {
	return (
		<div className="kubio-black-wizard-onboarding__extra-help-box">
			<h3>{ __( 'Need extra help?', 'kubio' ) }</h3>
			<p>
				{ __( 'Let our experts help. ', 'kubio' ) }
				<a
					href="https://kubiobuilder.com/contact/"
					target="_blank"
					rel="noreferrer"
				>
					{ __( 'Hire a Kubio Expert', 'kubio' ) }
				</a>
				{ __( ' to build your website for you', 'kubio' ) }
			</p>
		</div>
	);
};

export { ExtraHelpBox };
