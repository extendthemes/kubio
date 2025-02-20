import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { withColibriDataAutoSave, WithDataPathTypes } from '@kubio/core';
import { TinymceControlWithPath } from '@kubio/controls';
import { getBackendData } from '@kubio/utils';

const editorSettings = {
	toolbar1: 'bold,italic,link,kubioTags',
	onSetup: ( editor ) => {
		editor.addButton( 'kubioTags', {
			text: __( 'Tags', 'kubio' ),
			type: 'menubutton',
			menu: [
				{
					text: __( 'Year', 'kubio' ),
					onclick() {
						editor.insertContent( '{year}' );
					},
				},

				{
					text: __( 'Site name', 'kubio' ),
					onclick() {
						editor.insertContent( '{site-name}' );
					},
				},
			],
		} );
	},
};
let showHardcodedFreeCopyRight = false;

showHardcodedFreeCopyRight = getBackendData( 'activatedOnStage2' );

const Panel = () => {
	return (
		<PanelBody title={ __( 'Copyright Text', 'kubio' ) }>
			{ ! showHardcodedFreeCopyRight && (
				<TinymceControlWithPath
					label={ __( 'Copyright text', 'kubio' ) }
					type={ WithDataPathTypes.ATTRIBUTE }
					path={ 'template' }
					editorSettings={ editorSettings }
				/>
			) }
		</PanelBody>
	);
};

const computed = () => {};

const PanelWithData = withColibriDataAutoSave( computed )( Panel );

export default PanelWithData;
