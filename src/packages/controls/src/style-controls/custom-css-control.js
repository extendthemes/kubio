import { CUSTOM_CSS_KEY, customCssProblem } from '@kubio/style-manager';
import { useDebounce } from '@wordpress/compose';
import { useDispatch, useSelect } from '@wordpress/data';
import { useCallback, useRef, useState } from '@wordpress/element';
import { Button } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { CodeMirrorControl } from '../components';
import { ControlNotice } from '../notices/control-notice';

// Additional CSS for one element of one block: kept in the block as `kubio.css[element]` and drawn inside the element's
// own selector with this instance's class (StyleRender::customCss), after every rule Kubio prints, so it wins over the
// element's other settings and reaches this block only. WordPress's rules apply (CustomCss.php): only users who can edit
// CSS see the field (the panel's shouldRender) and keep what they write; CSS holding markup or unmatched braces isn't
// printed, and the field says why.

const PROBLEMS = {
	markup: __( 'Not applied: CSS can’t hold HTML tags.', 'kubio' ),
	braces: __(
		'Not applied: the braces don’t match, so the rules would leave this element.',
		'kubio'
	),
};

// the nested rules people write most, inserted at the cursor
const SNIPPETS = [
	{ label: '&:hover', css: '&:hover {\n\t\n}' },
	{ label: '& a', css: '& a {\n\t\n}' },
	// Kubio's devices: the renderers turn them into the real media queries ( expandDeviceQueries )
	{ label: '@tablet', css: '@tablet {\n\t\n}' },
	{ label: '@mobile', css: '@mobile {\n\t\n}' },
];

const CustomCssField = ( { clientId, element } ) => {
	const editorRef = useRef();
	const css = useSelect(
		( select ) =>
			select( 'core/block-editor' ).getBlockAttributes( clientId )
				?.kubio?.[ CUSTOM_CSS_KEY ]?.[ element ] ?? '',
		[ clientId, element ]
	);
	const { getBlockAttributes } = useSelect(
		( select ) => select( 'core/block-editor' ),
		[]
	);
	const { updateBlockAttributes } = useDispatch( 'core/block-editor' );
	const [ draft, setDraft ] = useState( css );

	// The code editor keeps the first onChange it gets, and a debounced call is dropped when its function changes: one
	// writer for the field's life (it is keyed by block and element), reading the block when it runs.
	const save = useCallback(
		( next ) => {
			const kubio = getBlockAttributes( clientId )?.kubio || {};
			const all = { ...( kubio[ CUSTOM_CSS_KEY ] || {} ) };
			if ( next.trim() ) {
				all[ element ] = next;
			} else {
				delete all[ element ];
			}
			const nextKubio = { ...kubio, [ CUSTOM_CSS_KEY ]: all };
			if ( ! Object.keys( all ).length ) {
				delete nextKubio[ CUSTOM_CSS_KEY ];
			}
			updateBlockAttributes( clientId, { kubio: nextKubio } );
			// eslint-disable-next-line react-hooks/exhaustive-deps
		},
		[ clientId, element ]
	);
	const write = useDebounce( save, 300 );
	const onChange = ( next ) => {
		setDraft( next );
		write( next );
	};
	const problem = customCssProblem( draft );

	return (
		<div className="kubio-custom-css">
			<CodeMirrorControl
				value={ css }
				onChange={ onChange }
				mode="css"
				editorRef={ editorRef }
			/>
			<div className="kubio-custom-css__snippets">
				{ SNIPPETS.map( ( snippet ) => (
					<Button
						key={ snippet.label }
						variant="secondary"
						size="small"
						onClick={ () => {
							const editor = editorRef.current;
							if ( ! editor ) {
								return;
							}
							const cursor = editor.getCursor();
							const before = editor.getLine( cursor.line ).trim()
								? '\n'
								: '';
							editor.replaceSelection( before + snippet.css );
							// the cursor inside the new rule
							const end = editor.getCursor();
							editor.setCursor( { line: end.line - 1, ch: 1 } );
							editor.focus();
						} }
					>
						{ snippet.label }
					</Button>
				) ) }
			</div>
			{ problem && (
				<ControlNotice status="error" content={ PROBLEMS[ problem ] } />
			) }
			<p className="kubio-custom-css__help">
				{ __(
					'Written inside this element’s own selector, for this block only: declarations, or nested rules such as “&:hover { … }”, “& a { … }”, “@tablet { … }” or “@mobile { … }” ( Kubio’s tablet and mobile ). It wins over the element’s other settings.',
					'kubio'
				) }
			</p>
		</div>
	);
};

/**
 * Advanced → "Additional CSS" for the element being edited.
 *
 * @param {Object} props
 * @param {Object} props.dataHelper    the block's data helper
 * @param {string} props.styledElement the element being edited
 */
const CustomCssControl = ( { dataHelper, styledElement } ) => {
	const clientId = dataHelper?.clientId;
	if ( ! clientId || ! styledElement ) {
		return null;
	}
	return (
		<CustomCssField
			key={ `${ clientId }-${ styledElement }` }
			clientId={ clientId }
			element={ styledElement }
		/>
	);
};

export { CustomCssControl };
