import { __ } from '@wordpress/i18n';
import { ContactInfoStep } from './contact-info-step';
import { FinalStep } from './final-step';
import { GeneralInfoStep } from './general-info-step';
import { PageInfoStep } from './page-info-step';
import { WelcomeStep } from './welcome-step';

export const wizardSteps = [
	{
		label: __( 'Welcome', 'kubio' ),
		description: __(
			'Tell us a few things about your new website.',
			'kubio'
		),
		name: 'welcome',
		component: WelcomeStep,
		skipNavigation: true,
	},
	{
		label: __( 'General information', 'kubio' ),
		description: __(
			'Tell us a few things about your new website.',
			'kubio'
		),
		name: 'general-info',
		component: GeneralInfoStep,
	},

	{
		label: __( 'Identity & contact', 'kubio' ),
		description: __(
			'Provide any contact information related to your business.',
			'kubio'
		),
		name: 'contact-info',
		component: ContactInfoStep,
	},

	{
		label: __( 'Page information', 'kubio' ),
		description: __(
			"Tell us a few things about the page we're about to generate.",
			'kubio'
		),
		name: 'page-info',
		component: PageInfoStep,
	},
	{
		label: __( 'Generate with Kubio AI', 'kubio' ),
		name: 'final-step',
		description: __(
			'Watch how Kubio AI does all the work for you.',
			'kubio'
		),
		component: FinalStep,
	},
];

