// kubio: no colord ( the dark theme body class hook is removed )
import { extend } from 'colord';
import namesPlugin from 'colord/plugins/names';
import a11yPlugin from 'colord/plugins/a11y';
import { SVG } from '@wordpress/components';
// kubio: no useCallback ( the dark theme body class hook is removed )
import { useMemo, memo } from '@wordpress/element';
import { useSelect } from '@wordpress/data';
import transformStyles from '../../utils/transform-styles';
import { store as blockEditorStore } from '../../store';
import { unlock } from '../../lock-unlock';
import type { EditorStyle } from '../../utils/transform-styles/types';
import type { StyleOverride } from '../../store/types';
import type { EditorStylesProps, EditorStylesStyle } from './types';

extend( [ namesPlugin, a11yPlugin ] );

// kubio: removed useDarkThemeBodyClassName ( Kubio sets no is-dark-theme class on the canvas body )

function EditorStyles( {
	styles,
	scope,
	transformOptions,
}: EditorStylesProps ) {
	const overrides = useSelect(
		( select ) => unlock( select( blockEditorStore ) ).getStyleOverrides(),
		[]
	);
	const [ transformedStyles, transformedSvgs ] = useMemo( () => {
		const _styles: EditorStylesStyle[] = Object.values( styles ?? [] );

		/*
		 * Custom CSS overrides are applied after all other overrides so they
		 * win the cascade at equal specificity, mirroring the front end where
		 * the custom CSS stylesheet is printed last. Both partitions keep the
		 * block order established by getStyleOverrides.
		 */
		const orderedOverrides = [
			...overrides.filter(
				( [ , override ]: [ string, StyleOverride ] ) =>
					override?.__unstableType !== 'custom-css'
			),
			...overrides.filter(
				( [ , override ]: [ string, StyleOverride ] ) =>
					override?.__unstableType === 'custom-css'
			),
		];

		for ( const [ id, override ] of orderedOverrides ) {
			const index = _styles.findIndex( ( { id: _id } ) => id === _id );
			// Overrides carry the fields of a style.
			const overrideWithId = { ...override, id } as EditorStylesStyle;
			if ( index === -1 ) {
				_styles.push( overrideWithId );
			} else {
				_styles[ index ] = overrideWithId;
			}
		}

		return [
			transformStyles(
				// The filter keeps the styles with CSS.
				_styles.filter( ( style ) => style?.css ) as EditorStyle[],
				scope,
				transformOptions
			),
			_styles
				.filter( ( style ) => style.__unstableType === 'svgs' )
				.map( ( style ) => style.assets )
				.join( '' ),
		];
	}, [ styles, overrides, scope, transformOptions ] );

	return (
		<>
			{ /* kubio: removed the style element of the dark theme body class */ }
			{ transformedStyles.map( ( css, index ) => (
				<style key={ index }>{ css }</style>
			) ) }
			<SVG
				xmlns="http://www.w3.org/2000/svg"
				viewBox="0 0 0 0"
				width="0"
				height="0"
				role="none"
				style={ {
					visibility: 'hidden',
					position: 'absolute',
					left: '-9999px',
					overflow: 'hidden',
				} }
				dangerouslySetInnerHTML={ { __html: transformedSvgs } }
			/>
		</>
	);
}

export default memo( EditorStyles );
