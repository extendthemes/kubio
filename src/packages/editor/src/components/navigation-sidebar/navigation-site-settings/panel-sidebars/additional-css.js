import { CodeMirrorControl, ControlNotice } from '@kubio/controls';
import { useCurrentPageBodyClasses } from '@kubio/editor-data';
import { useGlobalAdditionalCSS } from '@kubio/global-data';
import { PanelBody } from '@wordpress/components';
import { useDebounce } from '@wordpress/compose';
import { useEffect, useState } from '@wordpress/element';
import { useSelect } from '@wordpress/data';
import { customCssProblem } from '@kubio/style-manager';
import { __ } from '@wordpress/i18n';

export const AdditionalCSSPanel = () => {
	const bodyClasses = useCurrentPageBodyClasses();
	const { additionalCSS, setAdditionalCSS } = useGlobalAdditionalCSS();
	const [ css, setCss ] = useState( additionalCSS );

	useEffect( () => {
		if ( additionalCSS !== css ) {
			setCss( additionalCSS );
		}
	}, [ additionalCSS ] );

	const setAdditionalCSSDebounced = useDebounce( setAdditionalCSS, 300 );
	// WordPress lets only users who can edit CSS write it (a save by anyone else keeps the CSS that was there: CustomCss.php)
	const canEditCSS = useSelect(
		( select ) =>
			!! select( 'core/block-editor' ).getSettings()?.canEditCSS,
		[]
	);
	const problem = customCssProblem( css, false );

	const onChange = ( nextValue ) => {
		setAdditionalCSSDebounced( nextValue );
		setCss( nextValue );
	};

	return (
		<PanelBody
			initialOpen={ true }
			title={ __( 'Additional CSS', 'kubio' ) }
		>
			{ canEditCSS ? (
				<CodeMirrorControl
					value={ css }
					onChange={ onChange }
					mode={ 'css' }
				/>
			) : (
				<ControlNotice
					content={ __(
						'Only users who can edit CSS (administrators) can change the Additional CSS.',
						'kubio'
					) }
				/>
			) }
			{ canEditCSS && problem && (
				<ControlNotice
					status="error"
					content={ __(
						'Not applied: CSS can’t hold HTML tags.',
						'kubio'
					) }
				/>
			) }

			{ bodyClasses && !! bodyClasses.length && (
				<ControlNotice
					content={
						<>
							<span>
								{ __(
									'Current page has the following classes that can be used as top selectors:',
									'kubio'
								) }
							</span>
							<div>
								<strong>{ bodyClasses.join( ', ' ) }</strong>
							</div>
						</>
					}
				/>
			) }
		</PanelBody>
	);
};
