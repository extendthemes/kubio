import { KubioLoader } from '@kubio/icons';
import { Icon } from '@wordpress/components';
import { memo } from '@wordpress/element';
import { escapeHTML } from '@wordpress/escape-html';
import iframeContent from './iframe-content.html';
import { useRefEffect } from '@wordpress/compose';

const KubioBlinkingLogo = () => {
	return (
		<div className="kubio-loading-logo">
			<Icon icon={ KubioLoader } />
		</div>
	);
};

// the canvas loader ( a page switch ): the Kubio mark in a turning ring, like the full screen editor loader
// ( static/kubio-iframe-loader.html ); an iframe, so it keeps turning while the editor is busy
const KubioBlinkingLogoIframe = memo( ( { message = '' } ) => {
	const ref = useRefEffect(
		( iframe ) => {
			// an optional text under the ring ( none on a page switch )
			const content = iframeContent
				.replace( '{message_class}', message ? '' : 'hide' )
				.replace( '{message}', escapeHTML( message ) );

			iframe.contentWindow.document.open();
			iframe.contentWindow.document.write( content );
			iframe.contentWindow.document.close();
		},
		[ message ]
	);

	return (
		<iframe
			title="kubio-loader"
			ref={ ref }
			className="kubio-loading-logo-iframe"
		/>
	);
} );

export { KubioBlinkingLogo, KubioBlinkingLogoIframe };
