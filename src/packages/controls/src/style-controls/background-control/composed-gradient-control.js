import {
	bgGradientPresets,
	bgPatternById,
	bgPatternGradient,
} from '@kubio/style-manager';
import { cloneDeep, set } from 'lodash';
import { GradientControlWithPresets } from '../../components';
import { PatternSettings } from './pattern-control';

// a composed gradient's settings: what a background gradient can't draw ( a blur, a motion, an opacity, a fade ) left out
const COMPOSED_LEAVE_OUT = [ 'blur', 'motion', 'opacity', 'fade' ];

/**
 * A background gradient with Adrian's ready-made ones ( composed ) next to the simple ones: the background's Gradient
 * type and a gradient layer. A composed gradient keeps its pattern props with it ( `pattern`: { name, preset, vars,
 * options } ) and its gradient is written from them ( bgPatternGradient ), so the site draws a plain gradient. Every
 * composed one, a linear one too, is edited in its settings: its colors as the Colors list ( each with its own position ),
 * the rest behind the Advanced cog ( not in the gradient bar: the bar is the simple gradients' ).
 *
 * @param {Object}   props
 * @param {Object}   props.source   the gradient's source ( { type, gradient, pattern } )
 * @param {Function} props.onChange ( source ) => void; the block's background color is never touched ( a mesh's color
 *                                  under the spots is left out: the background color is that place, set by the user )
 */
const ComposedGradientControl = ( {
	source = {},
	onChange,
	...gradientProps
} ) => {
	const composedValue = source?.pattern;

	const write = ( next ) => {
		if ( ! next?.name ) {
			return;
		}
		// the color under a mesh's spots ( an aurora's dark sky ) is left out, transparent: what shows under the spots is
		// the block's background color, as the user set it ( no setting for it, nothing written to the background color )
		const under = next.vars?.c0;
		const value =
			under && under !== 'transparent'
				? { ...next, vars: { ...next.vars, c0: 'transparent' } }
				: next;
		onChange( {
			type: 'gradient',
			gradient: bgPatternGradient( value ),
			pattern: value,
		} );
	};

	// a setting reset: the preset's value, else the pattern's default ( written: a merge would keep the old one )
	const defaultOf = ( path ) => {
		const [ bucket, key ] = path.split( '.' );
		const preset = bgGradientPresets.find(
			( item ) => item.id === composedValue?.preset
		);
		const pattern = bgPatternById( composedValue?.name );
		return (
			preset?.value?.[ bucket ]?.[ key ] ??
			pattern?.defaults?.[ key ] ??
			pattern?.params?.find( ( param ) => param.key === key )?.default
		);
	};

	const settings = () => (
		<PatternSettings
			value={ composedValue }
			stacked
			leaveOut={ COMPOSED_LEAVE_OUT }
			onChange={ ( path, next ) =>
				write( set( cloneDeep( composedValue ), path, next ) )
			}
			// the items that repeat it reset with it ( they stay its copies )
			onReset={ ( path, alsoPaths = [] ) => {
				const next = cloneDeep( composedValue );
				[ path, ...alsoPaths ].forEach( ( one ) =>
					set( next, one, defaultOf( one ) )
				);
				write( next );
			} }
			onReplace={ write }
		/>
	);

	return (
		<GradientControlWithPresets
			{ ...gradientProps }
			value={ source?.gradient }
			withComposed={ true }
			// the composed preset picked: its tile marked
			composedKey={ composedValue?.preset }
			// a simple gradient: no composed settings kept
			onChange={ ( gradient ) =>
				onChange( { type: 'gradient', gradient, pattern: null } )
			}
			onComposedChange={ ( gradient, presetId ) =>
				write(
					bgGradientPresets.find( ( item ) => item.id === presetId )
						?.value
				)
			}
			renderComposed={
				composedValue?.name ? () => settings() : undefined
			}
		/>
	);
};

export { ComposedGradientControl };
