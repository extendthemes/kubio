import { ServerSideRender, shortcodeToString } from '@kubio/core';
import { AsyncModeProvider } from '@wordpress/data';
import _ from 'lodash';
import NamesOfBlocks from '../../../blocks-list';
const parseShortcode = ( shortcode ) => {
	let parsedShorcode = '';
	if ( _.isString( shortcode ) ) {
		parsedShorcode = shortcode;
	} else {
		parsedShorcode = shortcodeToString( shortcode );
	}
	return parsedShorcode;
};

const EditorShortcode = ( { shortcode, onChange, ...otherProps } ) => {
	const parsedShortcode = parseShortcode( shortcode );
	return (
		<AsyncModeProvider value={ true }>
			<ServerSideRender
				onChange={ onChange }
				block={ NamesOfBlocks.SHORTCODE }
				attributes={ { shortcode: parsedShortcode, inEditor: true } }
				{ ...otherProps }
			/>
		</AsyncModeProvider>
	);
};

export { EditorShortcode };
