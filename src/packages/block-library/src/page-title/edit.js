import { useNoticeOnBlockRemove } from '@kubio/core';
import { __ } from '@wordpress/i18n';
import { PageTitle } from './component';
import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { Toolbar } from './toolbar';

function LogoEdit( props ) {
	useNoticeOnBlockRemove(
		__(
			'You have just deleted the Page Title block. This block content automatically changes to the title you set for the page.',
			'kubio'
		),
		'warn',
		[
			{
				label: __( 'Read more', 'kubio' ),
				onClick: () => {
					// we need to do this in js - url param is opening the link on the same page
					window
						.open(
							'https://kubiobuilder.com/documentation/page-title-block/',
							__( 'Page Title', 'kubio' )
						)
						.focus();
				},
			},
		]
	);

	return (
		<>
			<Toolbar />
			<Content />
			<Style />
			<PageTitle { ...props } />
		</>
	);
}

export default LogoEdit;
