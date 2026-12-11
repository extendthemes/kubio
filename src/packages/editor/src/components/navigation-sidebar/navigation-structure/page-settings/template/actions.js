import { ProMoreOptions } from '@kubio/pro';
import { __ } from '@wordpress/i18n';

// "Create new template"
let PostTemplateActions = () => (
	<div className="edit-post-template__pro-link">
		<ProMoreOptions
			label={ __( 'More template settings in PRO', 'kubio' ) }
			urlArgs={ { source: 'template', content: 'create-new' } }
		/>
	</div>
);


export default PostTemplateActions;
