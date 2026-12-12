import { KubioPanelBody } from '@kubio/controls';
import { ContentInspectorControls } from '@kubio/inspectors';
import { ProMoreOptions } from '@kubio/pro';
import { __ } from '@wordpress/i18n';
import { Copyright } from './component';
import { Style } from './inspector/style';
import { Toolbar } from './toolbar';


// the copyright's text is a PRO feature ( the Content panel and the toolbar's text popover are not in the free build ):
// free shows the "… in PRO" link there; its style is in both
let Content = () => (
	<ContentInspectorControls>
		<KubioPanelBody title={ __( 'Copyright Text', 'kubio' ) }>
			<ProMoreOptions
				label={ __( 'More copyright options in PRO', 'kubio' ) }
				urlArgs={ {
					source: 'copyright-block',
					content: 'copyright-text',
				} }
			/>
		</KubioPanelBody>
	</ContentInspectorControls>
);


function CopyrightEdit( props ) {
	return (
		<>
			<Toolbar />
			<Content />
			<Style />
			<Copyright { ...props } />
		</>
	);
}

export default CopyrightEdit;
