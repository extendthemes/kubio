import { __ } from '@wordpress/i18n';

export const pageTypes = [
	{
		label: __( 'General', 'kubio' ),
		value: 'general',
	},
	{
		label: __( 'About Us', 'kubio' ),
		value: 'about',
	},
	{
		label: __( 'Services', 'kubio' ),
		value: 'services',
	},
	{
		label: __( 'Features', 'kubio' ),
		value: 'features',
	},
	{
		label: __( 'Portfolio', 'kubio' ),
		value: 'portfolio',
	},
	{
		label: __( 'Team', 'kubio' ),
		value: 'team',
	},
	{
		label: __( 'Gallery', 'kubio' ),
		value: 'gallery',
	},
	{
		label: __( 'F.A.Q.', 'kubio' ),
		value: 'faq',
	},
	{
		label: __( 'Pricing', 'kubio' ),
		value: 'pricing',
	},
	{
		label: __( 'Contact', 'kubio' ),
		value: 'contact',
	},
];

export const descriptionPlaceholder = __(
	'It will show the main features of our products, including our plans and user testimonials',
	'kubio'
);

export const defaultDescriptionByPurpose = {
	general: '',
	about: __(
		"This page should offer detailed information about our organization. Describe company's history, values, and mission and give visitors a clear understanding of our identity.",
		'kubio'
	),
	services: __(
		"This page focus is on showcasing our business's offerings. Present details about the specific products, solutions, or expertise our company provides to attract potential clients.",
		'kubio'
	),
	portfolio: __(
		'This page should display a showcase of our notable projects and work. Highlight completed assignments, creative ventures, or successful case studies that effectively demonstrate our competence and skills.',
		'kubio'
	),
	team: __(
		'A page that introduces visitors to our team members. Spotlight their individual roles, skills, and contributions within the organization to provide insight into our workforce.',
		'kubio'
	),
	contact: __(
		'A page that streamlines communication between our business and its audience. Incorporate contact forms, phone numbers, addresses, and social media links to provide visitors with convenient ways to get in touch.',
		'kubio'
	),

	features: __(
		'This page is dedicated to showcasing the key features and functionalities of our products or services. Highlight the unique aspects that set our offerings apart and provide value to customers.',
		'kubio'
	),
	gallery: __(
		'This page should present a visual gallery that displays images, videos, or multimedia content relevant to our business or organization.',
		'kubio'
	),
	faq: __(
		'This page should present comprehensive list of frequently asked questions and their respective answers. Address common queries that visitors might have about our products, services, policies, or any other relevant topics.',
		'kubio'
	),
	pricing: __(
		'This page should present clear and detailed pricing information for our products or services.',
		'kubio'
	),
};
